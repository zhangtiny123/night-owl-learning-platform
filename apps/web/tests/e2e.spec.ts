import { expect, test, type Locator, type Page } from "@playwright/test";

type TestRole = "student" | "mentor" | "instructor" | "author" | "evaluator" | "support" | "admin";

type PerformanceBudget = {
  maxDomContentLoadedMs: number;
  maxLoadEventMs: number;
  maxTransferKb: number;
  maxDomNodes: number;
  maxCumulativeLayoutShift: number;
};

declare global {
  interface Window {
    __nightOwlCumulativeLayoutShift?: number;
  }
}

const defaultPathByTestRole: Record<TestRole, string> = {
  student: "/student",
  mentor: "/mentor",
  instructor: "/instructor",
  author: "/author",
  evaluator: "/evaluator",
  support: "/support",
  admin: "/admin"
};

const criticalStudentPerformanceRoutes = [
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

const studentPerformanceBudget: PerformanceBudget = {
  maxDomContentLoadedMs: 2000,
  maxLoadEventMs: 3500,
  maxTransferKb: 12400,
  maxDomNodes: 3500,
  maxCumulativeLayoutShift: 0.1
};

const studentDashboardInitialUsefulContentBudgetMs = 1500;

async function switchAuthenticatedRole(page: Page, role: TestRole, path = defaultPathByTestRole[role]) {
  if (page.url() === "about:blank") {
    await page.goto(path);
  }
  await page.evaluate(([storageKey, nextRole, nextPath]) => {
    window.localStorage.setItem(storageKey, nextRole);
    window.history.pushState({}, "", nextPath);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, ["night-owl.authenticatedRole", role, path]);
  await expect(page).toHaveURL(new RegExp(`${path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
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

async function openStudentCourses(page: Page) {
  await page.goto("/student/courses");
  await expect(page).toHaveURL(/\/student\/courses$/);
}

async function openStudentAssessments(page: Page) {
  await page.goto("/student/assessments");
  await expect(page).toHaveURL(/\/student\/assessments$/);
}

async function expectRouteDensityWithin(page: Page, path: string, maxHeightRatio: number, maxMainSections: number) {
  await page.goto(path);
  const density = await page.evaluate(() => {
    const main = document.querySelector("main");
    return {
      heightRatio: Math.round((document.documentElement.scrollHeight / window.innerHeight) * 10) / 10,
      mainSections: main?.children.length ?? 0
    };
  });

  expect(density.heightRatio, path + " should stay route-focused").toBeLessThanOrEqual(maxHeightRatio);
  expect(density.mainSections, path + " should not become a full feature inventory").toBeLessThanOrEqual(maxMainSections);
}

async function expectStudentSupportHub(page: Page) {
  const studentSupportHub = page.getByRole("region", { name: /REQ-169 Student Support Hub/i });
  await expect(studentSupportHub).toBeVisible();
  await expect(studentSupportHub).toContainText("Student Support Hub");
  await expect(studentSupportHub).toContainText("Assigned mentor");
  await expect(studentSupportHub).toContainText("Course instructor contacts");
  await expect(studentSupportHub).toContainText("Dr. Elena Park for D338");
  await expect(studentSupportHub).toContainText("Prof. Nia Brooks for D281");
  await expect(studentSupportHub).toContainText("Dr. Mateo Singh for D320");
  await expect(studentSupportHub).toContainText("Assessment support");
  await expect(studentSupportHub).toContainText("Technical support");
  await expect(studentSupportHub).toContainText("Accessibility resources");
  await expect(studentSupportHub).toContainText("Library resources");
  await expect(studentSupportHub).toContainText("Student services");
  await expect(studentSupportHub).toContainText("REQ-169:student-support-hub");
  await expect(studentSupportHub).toContainText("REQ-170:support-contact-workflow");
  await expect(studentSupportHub).toContainText("REQ-170:target-validation");
}

async function measureStudentRoutePerformance(page: Page, path: string) {
  await page.addInitScript(() => {
    window.__nightOwlCumulativeLayoutShift = 0;
    const PerformanceObserverCtor = window.PerformanceObserver;

    if (!PerformanceObserverCtor) {
      return;
    }

    try {
      const observer = new PerformanceObserverCtor((list) => {
        for (const entry of list.getEntries()) {
          if ("hadRecentInput" in entry && !entry.hadRecentInput && "value" in entry && typeof entry.value === "number") {
            window.__nightOwlCumulativeLayoutShift = (window.__nightOwlCumulativeLayoutShift ?? 0) + entry.value;
          }
        }
      });
      observer.observe({ type: "layout-shift", buffered: true });
    } catch {
      window.__nightOwlCumulativeLayoutShift = 0;
    }
  });

  await page.goto(path, { waitUntil: "load" });
  await page.locator("main").waitFor({ state: "visible" });

  return page.evaluate(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const transferBytes = performance
      .getEntriesByType("resource")
      .reduce((total, entry) => total + ((entry as PerformanceResourceTiming).transferSize || 0), 0);

    return {
      domContentLoadedMs: Math.round(navigation?.domContentLoadedEventEnd ?? 0),
      loadEventMs: Math.round(navigation?.loadEventEnd ?? 0),
      transferKb: Math.round(transferBytes / 1024),
      domNodes: document.querySelectorAll("*").length,
      cumulativeLayoutShift: Number((window.__nightOwlCumulativeLayoutShift ?? 0).toFixed(3))
    };
  });
}

async function measureStudentDashboardInitialUsefulContent(page: Page) {
  const startedAt = Date.now();
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-233 next best action card/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-235 current academic status within 10 seconds/i })).toBeVisible();
  return Date.now() - startedAt;
}

test("Home routes students to owned workflows without rendering every workflow inline", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/(?:student)?$/);
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Courses$/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Roster$/ })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Platform Health$/ })).toHaveCount(0);
  await expect(page.getByLabel(/switch role/i)).toHaveCount(0);

  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeVisible();
  await expect(page.getByLabel("Authenticated principal")).toContainText("Avery Johnson");
  await expect(page.getByLabel("Authenticated principal")).toContainText("Student");
  const studentDashboardEvidence = page.getByRole("region", { name: "REQ-613 student dashboard trace evidence and REQ-631 route decomposition trace evidence" });
  await expect(studentDashboardEvidence).toContainText("REQ-613:student-dashboard");
  await expect(studentDashboardEvidence).toContainText("REQ-613:target-validation");
  await expect(page.getByLabel("Authenticated principal")).toContainText("Student authentication shell");
  const studentAuthShellEvidence = page.getByRole("region", { name: /REQ-490 student authentication shell trace evidence/i });
  await expect(studentAuthShellEvidence).toContainText("REQ-490:student-authentication-shell");
  await expect(studentAuthShellEvidence).toContainText("REQ-490:student-scoped-navigation");
  await expect(studentAuthShellEvidence).toContainText("REQ-490:student-route-authorization");
  await expect(studentAuthShellEvidence).toContainText("REQ-490:target-validation");
  const studentStatus = page.getByRole("region", { name: /REQ-438 student status card/i });
  await expect(studentStatus).toContainText("Student status");
  await expect(studentStatus).toContainText("Standing");
  await expect(studentStatus).toContainText("Term pace");
  await expect(studentStatus).toContainText("Assessment readiness");
  await expect(studentStatus).toContainText("Support status");
  await expect(studentStatus).toContainText("REQ-438:student-status-card");
  await expect(studentStatus).toContainText("REQ-438:target-validation");
  const alertBanner = page.getByRole("region", { name: /REQ-443 alert banner/i });
  await expect(alertBanner).toBeVisible();
  await expect(alertBanner.getByRole("status")).toContainText("Assessment blocker needs attention");
  await expect(alertBanner).toContainText("Managing Cloud Security is blocked until prior assessment feedback is resolved.");
  await expect(alertBanner).toContainText("REQ-443:alert-banner");
  await expect(alertBanner).toContainText("REQ-443:target-validation");
  const timeline = page.getByRole("region", { name: /REQ-444 timeline/i });
  await expect(timeline).toContainText("Student timeline");
  await expect(timeline.getByRole("progressbar", { name: /student timeline progress/i })).toHaveAttribute("aria-valuetext", "33% in progress");
  await expect(timeline).toContainText("Cloud Architecture submitted");
  await expect(timeline).toContainText("Linux evidence blocker");
  await expect(timeline).toContainText("Mentor pace review");
  await expect(timeline).toContainText("REQ-444:timeline");
  await expect(timeline).toContainText("REQ-444:target-validation");
  const degreeProgress = page.getByRole("region", { name: /REQ-440 degree progress bar/i });
  await expect(degreeProgress).toContainText("Degree progress");
  await expect(degreeProgress).toContainText("3 of 20 competency units complete; 17 CUs remaining.");
  await expect(degreeProgress.getByRole("progressbar", { name: /overall degree progress/i })).toHaveAttribute("aria-valuetext", "15% in progress");
  await expect(degreeProgress).toContainText("REQ-440:degree-progress-bar");
  await expect(degreeProgress).toContainText("REQ-440:target-validation");
  await expect(page.getByRole("region", { name: /REQ-235 current academic status within 10 seconds/i })).toContainText("3/20 CUs complete (15%)");
  const nextAction = page.getByRole("region", { name: /REQ-233 next best action card/i });
  await expect(nextAction).toContainText("What should I do next?");
  await expect(nextAction).toContainText("Priority next step");
  await expect(nextAction).toContainText("Cloud Architecture is ready for evaluator review");
  await expect(nextAction).toContainText("Open the Cloud Architecture workspace.");
  await expect(nextAction).toContainText("Upload the final artifact package.");
  await expect(nextAction).toContainText("Check evaluator feedback after submission.");
  await expect(nextAction).toContainText("REQ-518:what-to-do-next-guidance");
  await expect(nextAction).toContainText("REQ-518:target-validation");
  const repairFollowUps = page.getByRole("region", { name: /REQ-632 student UX repair follow-up set/i });
  await expect(repairFollowUps).toContainText("Student repair follow-ups");
  await expect(repairFollowUps).toContainText("As a student, I can resume the right learning work from the dashboard.");
  await expect(repairFollowUps).toContainText("As a student, I can address assessment blockers from the dashboard.");
  await expect(repairFollowUps).toContainText("As a student, I can reach the correct support path when I am stuck.");
  await expect(repairFollowUps).toContainText("REQ-632:student-ux-repair-follow-up-set");
  await expect(repairFollowUps).toContainText("REQ-632:target-validation");
  await expect(page.getByRole("region", { name: /Assessment readiness summary/i })).toContainText("Summary only: use the assessment route");
  await expect(page.getByRole("region", { name: /Mentor and support snapshot/i })).toContainText("Support route");
  await expect(page.getByRole("region", { exact: true, name: "REQ-495 assessment center" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: /REQ-048 degree plan screen/i })).toHaveCount(0);

  const studentRoutes = [
    { label: "Degree Plan", path: /\/student\/degree-plan$/, heading: /^Degree Plan$/i, region: /REQ-048 degree plan screen/i },
    { label: "Learning", path: /\/student\/learning$/, heading: /^Learning$/i, region: /REQ-471 learning workflow/i },
    { label: "Courses", path: /\/student\/courses$/, heading: /^Courses$/i, region: /REQ-243 active courses/i },
    { label: "Assessments", path: /\/student\/assessments$/, heading: /^Assessments$/i, region: /REQ-495 assessment center/i },
    { label: "Notifications", path: /\/student\/notifications$/, heading: /^Notifications$/i, region: /REQ-501 notification center/i },
    { label: "Resources", path: /\/student\/resources$/, heading: /^Resources$/i, headingLevel: 1, region: /REQ-256 resources/i },
    { label: "Support", path: /\/student\/support$/, heading: /^Support$/i, region: /REQ-289 student case status tracker/i }
  ];

  for (const route of studentRoutes) {
    await page.getByRole("link", { name: new RegExp("^" + route.label + "$", "i") }).click();
    await expect(page).toHaveURL(route.path);
    await expect(page.getByRole("heading", { level: route.headingLevel ?? 1, name: route.heading })).toBeVisible();
    await expect(page.getByRole("region", { name: route.region }).first()).toBeVisible();
    await page.getByRole("link", { name: /^Home$/i }).click();
    await expect(page).toHaveURL(/\/student$/);
  }

  await page.getByRole("button", { name: /open assessments/i }).click();
  await expect(page).toHaveURL(/\/student\/assessments$/);
  await expect(page.getByRole("button", { name: "Schedule", exact: true })).toBeVisible();
  await page.getByRole("link", { name: /^Home$/i }).click();
  await expect(page).toHaveURL(/\/student$/);
  const expandedRepairFollowUps = page.getByRole("region", { name: /REQ-632 student UX repair follow-up set/i });
  await expandedRepairFollowUps.getByRole("heading", { name: /student repair follow-ups/i }).click();
  await expandedRepairFollowUps.getByRole("button", { name: /continue learning/i }).click();
  await expect(page).toHaveURL(/\/student\/learning$/);
  await expect(page.getByRole("heading", { level: 1, name: /^Learning$/i })).toBeVisible();
  await page.getByRole("link", { name: /^Home$/i }).click();
  await expect(page).toHaveURL(/\/student$/);
  await page.getByRole("button", { name: /contact support/i }).click();
  await expect(page).toHaveURL(/\/student\/support$/);
  await expectStudentSupportHub(page);
});

test("student can log in to the dashboard for REQ-603", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByRole("heading", { name: /sign in to your student dashboard/i })).toBeVisible();
  const loginEvidence = page.getByRole("region", { name: /REQ-603 login to dashboard trace evidence/i });
  await expect(loginEvidence).toContainText("REQ-603:login-entry-point");
  await expect(loginEvidence).toContainText("REQ-603:login-to-dashboard");
  await expect(loginEvidence).toContainText("REQ-603:target-validation");

  await page.getByRole("button", { name: /sign in/i }).click();

  await expect(page).toHaveURL(/\/student$/);
  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeVisible();
  await expect(page.getByLabel("Authenticated principal")).toContainText("Avery Johnson");
});

test("student can launch courseware from the dashboard for REQ-604", async ({ page }) => {
  await page.goto("/");

  const launchRegion = page.getByRole("region", { name: /REQ-604 dashboard to course launch/i });
  await expect(launchRegion).toBeVisible();
  await expect(launchRegion).toContainText("Resume Linux Foundations");
  await expect(launchRegion).toContainText("Launch ready");
  await expect(launchRegion).toContainText("REQ-604:dashboard-course-launch");
  await expect(launchRegion).toContainText("REQ-604:dashboard-workspace-fallback");
  await expect(launchRegion).toContainText("REQ-604:target-validation");

  const launchLink = launchRegion.getByRole("link", { name: /launch courseware from dashboard for linux foundations/i });
  await expect(launchLink).toHaveAttribute("target", "_blank");
  const popupPromise = page.waitForEvent("popup");
  await launchLink.click();
  const popup = await popupPromise;
  await popup.close();
  await expect(launchRegion).toContainText("Courseware launch recorded");

  await launchRegion.getByRole("button", { name: /open workspace/i }).click();
  await expect(page).toHaveURL(/\/student\/courses\/linux-foundations$/);
  await expect(page.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeVisible();
});

test("student courses expose REQ-042 and REQ-439 course card evidence", async ({ page }) => {
  await openStudentCourses(page);

  const courseCards = page.getByRole("region", { name: /REQ-234 active course cards/i });
  await expect(courseCards.getByRole("article", { name: /cloud architecture active course card/i })).toBeVisible();
  await expect(courseCards).toContainText("D338");
  await expect(courseCards).toContainText("Cloud Architecture");
  await expect(courseCards).toContainText(/competency readiness/i);
  await expect(courseCards).toContainText("Submitted");
  await expect(courseCards).toContainText("Learning unit completed today");
  await expect(courseCards).toContainText("Review evaluator rubric");
  await expect(courseCards).toContainText("REQ-042:active-course-card-status-summary");
  await expect(courseCards).toContainText("REQ-042:target-validation");
  await expect(courseCards).toContainText("REQ-439:course-card");
  await expect(courseCards).toContainText("REQ-439:target-validation");
});

test("student learning flow exposes AI study recommendations for REQ-544", async ({ page }) => {
  await page.goto("/student/learning");

  const aiStudy = page.getByRole("region", { name: /REQ-544 AI study recommendations/i });
  await expect(aiStudy).toBeVisible();
  await expect(aiStudy).toContainText("AI study recommendations");
  await expect(aiStudy).toContainText("Target validation passed");
  await expect(aiStudy).toContainText("AI study focus: Linux service readiness");
  await expect(aiStudy).toContainText("Services, permissions, and readiness quiz review");
  await expect(aiStudy).toContainText("Evidence signals");
  await expect(aiStudy).toContainText("Recommended study actions");
  await expect(aiStudy).toContainText("Instructor can replace or defer this AI study recommendation");
  await expect(aiStudy).toContainText("REQ-544:ai-study-recommendations");
  await expect(aiStudy).toContainText("REQ-544:ai-study-governance");
  await expect(aiStudy).toContainText("REQ-544:target-validation");

  await aiStudy.getByRole("button", { name: /open AI recommended study/i }).click();
  await expect(page).toHaveURL(/\/student\/courses\/linux-foundations$/);
});

test("student notification center exposes REQ-501 inbox and target validation", async ({ page }) => {
  await page.goto("/student");

  await page.getByRole("button", { name: /notifications, 1 unread/i }).click();
  const menu = page.getByRole("menu", { name: /notifications/i });
  await expect(menu).toContainText("Notification center");
  await expect(menu).toContainText("Assessment appointment confirmed");
  await menu.getByText("Open notification center").click();

  await expect(page).toHaveURL(/\/student\/notifications$/);
  const center = page.getByRole("region", { name: /REQ-501 notification center/i });
  await expect(center).toContainText("Notification center");
  await expect(center).toContainText("Target validation passed");
  await expect(center).toContainText("SMS provider rejected the destination number.");
  await expect(center).toContainText("Push");
  await expect(center).toContainText("REQ-501:notification-center");
  await expect(center).toContainText("REQ-501:target-validation");
  await expect(center).toContainText("REQ-460:notification-center");
  await expect(center).toContainText("REQ-517:sms-push-notifications");
  await expect(center).toContainText("REQ-517:target-validation");
});

test("student dashboard exposes REQ-572 frontend E2E smoke validation evidence", async ({ page }) => {
  await page.goto("/");

  const frontendE2eSmoke = page.getByRole("region", { name: /REQ-572 frontend E2E smoke validation trace evidence/i });
  await expect(frontendE2eSmoke).toContainText("Frontend E2E smoke tests pass");
  await expect(frontendE2eSmoke).toContainText("Target validation passed");
  await expect(frontendE2eSmoke).toContainText("Role-scoped navigation, route ownership, workflow actions, and trace evidence assertions");
  await expect(frontendE2eSmoke).toContainText("REQ-572:frontend-e2e-smoke-suite");
  await expect(frontendE2eSmoke).toContainText("REQ-572:trace-evidence-assertions");
  await expect(frontendE2eSmoke).toContainText("REQ-572:target-validation");
});

test("student dashboard exposes REQ-592 critical and serious accessibility release gate evidence", async ({ page }) => {
  await page.goto("/");

  const releaseGate = page.getByRole("region", {
    name: /REQ-592 critical and serious accessibility release gate trace evidence/i
  });
  await expect(releaseGate).toContainText("No critical or serious accessibility violations");
  await expect(releaseGate).toContainText("Target validation passed");
  await expect(releaseGate).toContainText("Release route scans filter axe violations by critical and serious impact");
  await expect(releaseGate).toContainText("REQ-592:critical-serious-a11y-gate");
  await expect(releaseGate).toContainText("REQ-592:role-scoped-release-route-coverage");
  await expect(releaseGate).toContainText("REQ-592:target-validation");
});

test("critical student pages pass REQ-585 Lighthouse-equivalent performance budgets", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  for (const route of criticalStudentPerformanceRoutes) {
    const metrics = await measureStudentRoutePerformance(page, route.path);

    expect(metrics.domContentLoadedMs, `${route.name} DOMContentLoaded budget`).toBeLessThanOrEqual(
      studentPerformanceBudget.maxDomContentLoadedMs
    );
    expect(metrics.loadEventMs, `${route.name} load event budget`).toBeLessThanOrEqual(studentPerformanceBudget.maxLoadEventMs);
    expect(metrics.transferKb, `${route.name} transferred resource budget`).toBeLessThanOrEqual(
      studentPerformanceBudget.maxTransferKb
    );
    expect(metrics.domNodes, `${route.name} DOM size budget`).toBeLessThanOrEqual(studentPerformanceBudget.maxDomNodes);
    expect(metrics.cumulativeLayoutShift, `${route.name} cumulative layout shift budget`).toBeLessThanOrEqual(
      studentPerformanceBudget.maxCumulativeLayoutShift
    );
  }

  expect(pageErrors, "critical student pages should not throw JavaScript errors").toEqual([]);

  await page.goto("/");
  const performanceEvidence = page.getByRole("region", { name: /REQ-585 student performance budget trace evidence/i });
  await expect(performanceEvidence).toContainText("Student performance budget check passes");
  await expect(performanceEvidence).toContainText("Target validation passed");
  await expect(performanceEvidence).toContainText("Dashboard, degree plan, learning, course workspace");
  await expect(performanceEvidence).toContainText("Navigation Timing");
  await expect(performanceEvidence).toContainText("REQ-585:student-page-performance-budget");
  await expect(performanceEvidence).toContainText("REQ-585:lighthouse-equivalent-budget");
  await expect(performanceEvidence).toContainText("REQ-585:target-validation");
});

test("student dashboard initial useful content passes REQ-593 normal broadband budget", async ({ page }) => {
  const initialUsefulContentMs = await measureStudentDashboardInitialUsefulContent(page);
  expect(initialUsefulContentMs, "student dashboard first useful content budget").toBeLessThanOrEqual(
    studentDashboardInitialUsefulContentBudgetMs
  );

  const evidence = page.getByRole("region", { name: /REQ-593 student dashboard initial useful content trace evidence/i });
  await expect(evidence).toContainText("Student dashboard initial useful content loads quickly");
  await expect(evidence).toContainText("Target validation passed");
  await expect(evidence).toContainText("10 Mbps down, 2 Mbps up, 40 ms RTT");
  await expect(evidence).toContainText("REQ-593:initial-useful-content");
  await expect(evidence).toContainText("REQ-593:normal-broadband-budget");
  await expect(evidence).toContainText("REQ-593:target-validation");
});

test("student dashboard exposes REQ-607 student critical systems evidence", async ({ page }) => {
  await page.goto("/");

  const evidence = page.getByRole("region", { name: "REQ-607 student critical systems trace evidence" }).first();
  await expect(evidence).toContainText("Student critical systems");
  await expect(evidence).toContainText("Student dashboard, identity, degree plan, course access, assessment center, and submission upload are critical systems.");
  await expect(evidence).toContainText("Target validation passed");
  await expect(evidence).toContainText("Student dashboard");
  await expect(evidence).toContainText("Identity");
  await expect(evidence).toContainText("Degree plan");
  await expect(evidence).toContainText("Course access");
  await expect(evidence).toContainText("Assessment center");
  await expect(evidence).toContainText("Submission upload");
  await expect(evidence).toContainText("REQ-607:student-dashboard-critical-system");
  await expect(evidence).toContainText("REQ-607:identity-critical-system");
  await expect(evidence).toContainText("REQ-607:degree-plan-critical-system");
  await expect(evidence).toContainText("REQ-607:course-access-critical-system");
  await expect(evidence).toContainText("REQ-607:assessment-center-critical-system");
  await expect(evidence).toContainText("REQ-607:submission-upload-critical-system");
  await expect(evidence).toContainText("REQ-607:target-validation");
});

test("representative staff and admin routes remain reachable through role-scoped navigation", async ({ page }) => {
  await page.goto("/student");
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Roster$/ })).toHaveCount(0);
  await expect(page.getByRole("region", { name: /REQ-498 mentor workbench/i })).toHaveCount(0);

  await switchAuthenticatedRole(page, "mentor");
  await expect(page.getByRole("region", { name: /REQ-498 mentor workbench/i })).toBeVisible();
  const mentorParity = page.getByRole("region", { name: /REQ-631 staff journey parity evidence/i });
  await expect(mentorParity).toContainText("Active role: Mentor");
  await expect(mentorParity).toContainText("REQ-022:staff-journey-platform-value");
  await expect(mentorParity).toContainText("REQ-132:mentor-student-context");
  await expect(mentorParity).toContainText("REQ-189:staff-search-filters");
  await expect(mentorParity).toContainText("REQ-194:staff-canonical-events");
  await expect(mentorParity).toContainText("REQ-196:staff-analytics-models");
  await expect(mentorParity).toContainText("REQ-223:staff-audit-coverage");
  await expect(mentorParity).toContainText("REQ-586:staff-a11y-coverage");
  await expect(mentorParity).toContainText("REQ-631:staff-journey-parity");
  await page.getByRole("link", { name: /^Requests$/i }).click();
  await expect(page).toHaveURL(/\/mentor\/requests$/);
  await expect(page.getByRole("region", { name: /REQ-053 mentor acceleration request review/i })).toBeVisible();

  await switchAuthenticatedRole(page, "instructor");
  await page.getByRole("link", { name: /^Content Health$/i }).click();
  await expect(page).toHaveURL(/\/instructor\/content-health$/);
  await expect(page.getByRole("region", { name: /REQ-199 instructor competency gaps and assessment readiness/i })).toBeVisible();
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Resources$/ })).toHaveCount(0);

  await switchAuthenticatedRole(page, "author");
  const authoring = page.getByRole("region", { name: /REQ-514 advanced curriculum authoring/i });
  await expect(authoring).toBeVisible();
  await expect(authoring).toContainText("Advanced curriculum authoring");
  await expect(authoring).toContainText("Versioned blueprints");
  await expect(authoring).toContainText("CLOUD-SVC-002 managed service tradeoffs");
  await expect(authoring).toContainText("Practice decision checkpoint");
  await expect(authoring).toContainText("Assessment alignment");
  await expect(authoring).toContainText("Target validation passed");
  await expect(authoring).toContainText("REQ-514:advanced-curriculum-authoring");
  await expect(authoring).toContainText("REQ-514:authoring-validation-gates");
  await expect(authoring).toContainText("REQ-514:target-validation");
  const authoringWorkflows = page.getByRole("region", { name: /REQ-547 curriculum authoring workflows/i });
  await expect(authoringWorkflows).toBeVisible();
  await expect(authoringWorkflows).toContainText("Curriculum authoring workflows");
  await expect(authoringWorkflows).toContainText("Target validation passed");
  await expect(authoringWorkflows).toContainText("Publish handoff");
  await expect(authoringWorkflows).toContainText("Peer design review");
  await expect(authoringWorkflows).toContainText("Ready for Curriculum and Content Admin queue.");
  await expect(authoringWorkflows).toContainText("REQ-547:curriculum-authoring-workflow");
  await expect(authoringWorkflows).toContainText("REQ-547:authoring-governance-handoff");
  await expect(authoringWorkflows).toContainText("REQ-547:target-validation");
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Platform Health$/ })).toHaveCount(0);

  await switchAuthenticatedRole(page, "support");
  await page.getByRole("link", { name: /^Knowledge$/i }).click();
  await expect(page).toHaveURL(/\/support\/knowledge$/);
  await expect(page.getByRole("region", { name: /REQ-287 support path finder/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-631 staff journey parity evidence/i })).toContainText("/support/knowledge");

  await switchAuthenticatedRole(page, "evaluator");
  await expect(page.getByRole("region", { name: /REQ-500 evaluator queue basic workflow/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-500 evaluator queue basic workflow/i })).toContainText("Target validation Passed");
  await expect(page.getByRole("region", { name: /REQ-500 evaluator queue basic workflow/i })).toContainText("Filter assigned submissions");
  await expect(page.getByRole("region", { name: /REQ-500 evaluator queue basic workflow/i })).toContainText("Open assigned review");
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-500:evaluator-queue-basic-workflow");
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-500:target-validation");
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-500:trace-evidence");
  await page.getByRole("link", { name: /^Rubrics$/i }).click();
  await expect(page).toHaveURL(/\/evaluator\/rubrics$/);
  await expect(page.getByRole("heading", { name: /performance assessment rubric review/i })).toBeVisible();

  await switchAuthenticatedRole(page, "admin");
  await page.getByRole("link", { name: /^Integration Health$/i }).click();
  await expect(page).toHaveURL(/\/admin\/integration-health$/);
  await expect(page.getByRole("region", { name: /REQ-505 admin integration health page REQ-606 admin integration health page REQ-622 integration health dashboard/i })).toBeVisible();
  const adminIntegrationHealth = page.getByRole("region", { name: /REQ-206 admin integration health REQ-505 admin integration health REQ-606 admin integration health REQ-622 integration health dashboard/i });
  await expect(adminIntegrationHealth).toContainText("REQ-606:target-validation");
  await expect(adminIntegrationHealth).toContainText("REQ-622:integration-health-dashboard");
  await expect(adminIntegrationHealth).toContainText("REQ-622:target-validation");
  await page.getByRole("link", { name: /^Reporting Warehouse$/i }).click();
  await expect(page).toHaveURL(/\/admin\/reporting-warehouse$/);
  await expect(page.getByRole("region", { name: /REQ-515 full reporting warehouse evidence/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-551 accreditation reporting exports/i })).toBeVisible();
  await page.getByRole("link", { name: /^Platform Health$/i }).click();
  await expect(page).toHaveURL(/\/admin\/platform-health$/);
  await expect(page.getByRole("region", { name: /REQ-209 admin data re-sync/i })).toBeVisible();
  const operationalDashboards = page.getByRole("region", { name: /REQ-537 operational dashboards/i });
  await expect(operationalDashboards).toBeVisible();
  await expect(operationalDashboards).toContainText("Workflow health and operations triage");
  await expect(operationalDashboards).toContainText("Assessment scheduling SLO");
  await expect(operationalDashboards).toContainText("Assessment access exceptions");
  await expect(operationalDashboards).toContainText("REQ-537:target-validation");
});

test("support knowledge search filters by all required REQ-189 dimensions", async ({ page }) => {
  await switchAuthenticatedRole(page, "support", "/support/knowledge");

  const supportKnowledgeFilters = page.getByRole("region", { name: /REQ-189 support knowledge filters/i });
  await expect(supportKnowledgeFilters).toBeVisible();
  await expect(supportKnowledgeFilters).toContainText("Target validation passed");
  await expect(supportKnowledgeFilters).toContainText("3 matching results");
  await expect(supportKnowledgeFilters).toContainText("REQ-189:staff-search-filters");
  await expect(supportKnowledgeFilters).toContainText("REQ-189:combined-filter-matching");
  await expect(supportKnowledgeFilters).toContainText("REQ-189:target-validation");

  await supportKnowledgeFilters.getByRole("combobox", { name: /^Course$/i }).selectOption("Cloud Architecture");
  await supportKnowledgeFilters.getByRole("combobox", { name: /^Competency$/i }).selectOption("Document tradeoffs");
  await supportKnowledgeFilters.getByRole("combobox", { name: /^Resource$/i }).selectOption("Assessment guide");
  await supportKnowledgeFilters.getByRole("combobox", { name: /^Topic$/i }).selectOption("Assessment access");
  await supportKnowledgeFilters.getByRole("combobox", { name: /^Assessment$/i }).selectOption("Performance");

  await expect(supportKnowledgeFilters).toContainText("1 matching results");
  await expect(supportKnowledgeFilters).toContainText("Cloud Architecture performance assessment guide");
  await expect(supportKnowledgeFilters).not.toContainText("Linux lab connectivity checklist");
  await expect(supportKnowledgeFilters).not.toContainText("Accessibility accommodation request steps");

  await supportKnowledgeFilters.getByRole("combobox", { name: /^Assessment$/i }).selectOption("Objective");
  await expect(supportKnowledgeFilters).toContainText("0 matching results");
  await expect(supportKnowledgeFilters).toContainText("No support knowledge results match these filters");
});

test("breadcrumbs expose route hierarchy without crossing role scopes", async ({ page }) => {
  await page.goto("/student/courses/linux-foundations");

  const studentBreadcrumbs = page.getByRole("navigation", { name: /breadcrumbs/i });
  await expect(studentBreadcrumbs.getByRole("link", { name: /^Student$/i })).toHaveAttribute("href", "/student");
  await expect(studentBreadcrumbs.getByRole("link", { name: /^Courses$/i })).toHaveAttribute("href", "/student/courses");
  await expect(studentBreadcrumbs.getByText("Linux Foundations")).toHaveAttribute("aria-current", "page");
  await expect(studentBreadcrumbs).toContainText("REQ-437:role-scoped-breadcrumbs");
  await expect(studentBreadcrumbs).toContainText("REQ-437:current-page-breadcrumb");
  await expect(studentBreadcrumbs).toContainText("REQ-437:target-validation");

  await studentBreadcrumbs.getByRole("link", { name: /^Courses$/i }).click();
  await expect(page).toHaveURL(/\/student\/courses$/);
  await expect(page.getByRole("navigation", { name: /breadcrumbs/i }).getByText("Courses")).toHaveAttribute("aria-current", "page");

  await switchAuthenticatedRole(page, "admin", "/admin/platform-health");
  const adminBreadcrumbs = page.getByRole("navigation", { name: /breadcrumbs/i });
  await expect(adminBreadcrumbs.getByRole("link", { name: /^Admin$/i })).toHaveAttribute("href", "/admin");
  await expect(adminBreadcrumbs.getByText("Platform Health")).toHaveAttribute("aria-current", "page");
  await expect(adminBreadcrumbs.getByRole("link", { name: /^Courses$/i })).toHaveCount(0);
});

test("primary routes stay within focused route-density budgets", async ({ page }) => {
  const routeBudgets = [
    { path: "/student", role: "student", maxHeightRatio: 15, maxMainSections: 18 },
    { path: "/student/degree-plan", role: "student", maxHeightRatio: 16, maxMainSections: 32 },
    { path: "/student/learning", role: "student", maxHeightRatio: 16, maxMainSections: 24 },
    { path: "/student/courses", role: "student", maxHeightRatio: 28, maxMainSections: 24 },
    { path: "/student/assessments", role: "student", maxHeightRatio: 67, maxMainSections: 90 },
    { path: "/student/notifications", role: "student", maxHeightRatio: 12, maxMainSections: 18 },
    { path: "/student/resources", role: "student", maxHeightRatio: 24, maxMainSections: 32 },
    { path: "/student/support", role: "student", maxHeightRatio: 12, maxMainSections: 35 },
    { path: "/mentor/requests", role: "mentor", maxHeightRatio: 10, maxMainSections: 28 },
    { path: "/instructor/content-health", role: "instructor", maxHeightRatio: 12, maxMainSections: 32 },
    { path: "/support/knowledge", role: "support", maxHeightRatio: 15, maxMainSections: 34 },
    { path: "/evaluator/rubrics", role: "evaluator", maxHeightRatio: 13, maxMainSections: 38 },
    { path: "/admin/integration-health", role: "admin", maxHeightRatio: 24, maxMainSections: 2 },
    { path: "/admin/platform-health", role: "admin", maxHeightRatio: 46, maxMainSections: 36 }
  ] as const;

  for (const route of routeBudgets) {
    await switchAuthenticatedRole(page, route.role, route.path);
    await expectRouteDensityWithin(page, route.path, route.maxHeightRatio, route.maxMainSections);
  }
});

test("REQ-631 prevents duplicated dashboard workspaces across sibling student routes", async ({ page }) => {
  await page.goto("/student");

  const visiblePrimarySectionCount = await page.getByRole("region", { name: /^Student workspace$/ }).evaluate((workspace) => (
    Array.from(workspace.children).filter((child) => child instanceof HTMLElement && !child.classList.contains("sr-only")).length
  ));
  expect(visiblePrimarySectionCount, "Home must stay focused to no more than six primary sections").toBeLessThanOrEqual(6);

  const routeEvidence = page.getByRole("region", { name: /REQ-631 route decomposition trace evidence/i });
  await expect(routeEvidence).toContainText("REQ-631:focused-dashboard-route-decomposition");
  await expect(routeEvidence).toContainText("REQ-631:owned-workflow-routes");
  await expect(routeEvidence).toContainText("REQ-631:course-detail-route-guard");
  await expect(routeEvidence).toContainText("REQ-631:route-density-duplicate-regression");
  await expect(routeEvidence).toContainText("REQ-631:target-validation");

  await page.goto("/student/assessments");
  await expect(page.getByRole("region", { exact: true, name: "REQ-495 assessment center" })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-234 active course cards/i })).toHaveCount(0);

  await page.goto("/student/courses");
  await expect(page.getByRole("region", { name: /REQ-234 active course cards/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-235 current academic status within 10 seconds/i })).toHaveCount(0);
  await expect(page.getByRole("region", { name: /REQ-233 next best action card/i })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toHaveCount(0);

  await page.goto("/student/courses/not-a-current-course");
  await expect(page.getByRole("status", { name: /course not found/i })).toContainText("No current course route matches");
  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toHaveCount(0);
});

test("student Learning workflow exposes REQ-471 target validation and course actions", async ({ page }) => {
  await page.goto("/student/learning");

  await expect(page.getByRole("heading", { level: 1, name: /^Learning$/i })).toBeVisible();
  const learning = page.getByRole("region", { name: /REQ-471 learning workflow/i });
  await expect(learning).toContainText("Target validation Passed");
  await expect(learning).toContainText("Active courses");
  await expect(learning).toContainText("Learning units");
  await expect(learning).toContainText("Launch-ready resources");

  const courses = page.getByRole("region", { name: /REQ-471 active learning courses/i });
  await expect(courses).toContainText("Cloud Architecture");
  await expect(courses).toContainText("Linux Foundations");
  await expect(courses).toContainText("Recommended next unit");
  await expect(courses).toContainText("REQ-471:student-learning-workflow");

  const traceEvidence = page.getByRole("region", { name: /REQ-471 learning trace evidence/i });
  await expect(traceEvidence).toContainText("REQ-471:student-learning-workflow");
  await expect(traceEvidence).toContainText("REQ-471:target-validation");
  await expect(traceEvidence).toContainText("REQ-471:trace-evidence");
  await expect(traceEvidence).toContainText("REQ-254:learning-unit-list");
  await expect(traceEvidence).toContainText("REQ-255:recommended-next-learning-unit");

  await courses.getByRole("button", { name: /open course workspace/i }).nth(1).click();
  await expect(page).toHaveURL(/\/student\/courses\/linux-foundations$/);
  await expect(page.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeVisible();
  const learningPath = page.getByRole("region", { name: /REQ-519 competency-mapped learning path/i });
  await expect(learningPath).toContainText("Target validation passed");
  await expect(learningPath).toContainText("Users, permissions, and services");
  await expect(learningPath).toContainText("Linux command workflows, Service configuration");
  await expect(learningPath).toContainText("Continue practice: Command-line practice set");
  await expect(learningPath).toContainText("REQ-519:competency-mapped-learning-path");
  await expect(learningPath).toContainText("REQ-519:target-validation");
});

test("student resources workflow exposes target validation and route-owned actions", async ({ page }) => {
  await page.goto("/student/resources");

  await expect(page.getByRole("heading", { level: 1, name: /^Resources$/i })).toBeVisible();
  const resources = page.getByRole("region", { name: /^REQ-256 resources$/i });
  await expect(resources).toContainText("Target validation passed");
  await expect(resources).toContainText("Approved learner-visible materials");
  await expect(resources).toContainText("Signed, context-bound, return URL allowed");

  const offlineAccess = page.getByRole("region", { name: /REQ-543 offline mobile resource access/i });
  await expect(offlineAccess).toContainText("Offline resource packs");
  await expect(offlineAccess).toContainText("Target validation passed");
  await expect(offlineAccess).toContainText("Cloud Architecture offline pack");
  await expect(offlineAccess).toContainText("Available offline");
  await expect(offlineAccess).toContainText("Linux Foundations offline pack");
  await expect(offlineAccess).toContainText("Needs refresh");
  await expect(offlineAccess).toContainText("REQ-543:offline-mobile-resource-pack");
  await expect(offlineAccess).toContainText("REQ-543:target-validation");

  const collections = page.getByRole("region", { name: /REQ-256 resource collections/i });
  await expect(collections).toContainText("Current course materials");
  await expect(collections).toContainText("Learning support resources");
  await expect(collections).toContainText("Library and research resources");
  await expect(collections).toContainText("REQ-256:student-resource-collection");
  await expect(collections).toContainText("REQ-256:resource-target-validation");

  const directory = page.getByRole("region", { name: /REQ-256 course resource directory/i });
  await expect(directory).toContainText("Architecture resilience guide");
  await expect(directory).toContainText("Cloud Architecture");

  const supportAndLibrary = page.getByRole("region", { name: /REQ-256 support and library resources/i });
  await expect(supportAndLibrary).toContainText("Accessibility resources");
  await expect(supportAndLibrary).toContainText("Research help, databases, and citation guidance");

  const traceEvidence = page.getByRole("region", { name: /REQ-256 and REQ-543 resources trace evidence/i });
  await expect(traceEvidence).toContainText("REQ-543:offline-mobile-resource-access");
  await expect(traceEvidence).toContainText("REQ-543:target-validation");
  await expect(traceEvidence).toContainText("REQ-543:trace-evidence");

  await collections.getByRole("button", { name: /open course resources/i }).click();
  await expect(page).toHaveURL(/\/student\/courses$/);
});

test("student resources workspace searches across resources and help content for REQ-535", async ({ page }) => {
  await page.goto("/student/resources");

  const searchDiscovery = page.getByRole("region", { name: /REQ-535 resource and help search/i });
  await expect(searchDiscovery).toContainText("Target validation passed");
  await expect(searchDiscovery).toContainText("REQ-535:resource-help-search");
  await expect(searchDiscovery).toContainText("REQ-535:target-validation");
  await expect(searchDiscovery).toContainText("REQ-535:trace-evidence");

  const searchBox = searchDiscovery.getByRole("searchbox", { name: /search resources/i });
  await searchBox.fill("least privilege");
  await expect(searchDiscovery).toContainText("Identity and access control guide");
  await expect(searchDiscovery).toContainText("Course resource");

  await searchBox.fill("library");
  await expect(searchDiscovery).toContainText("Library resources");
  await expect(searchDiscovery).toContainText("Help content");
});

test("student session is denied on cross-role direct staff URLs", async ({ page }) => {
  await page.goto("/student");
  await switchAuthenticatedRole(page, "student", "/mentor/requests");

  await expect(page.getByRole("alert", { name: /access denied/i })).toContainText("outside your authenticated workspace");
  await expect(page.getByRole("heading", { name: /acceleration review/i })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Requests$/ })).toHaveCount(0);
  await expect(page.getByLabel("Authenticated principal")).toContainText("Student authentication shell");
  await expect(page.getByRole("region", { name: /REQ-490 student authentication shell trace evidence/i })).toContainText("REQ-490:student-route-authorization");

  await switchAuthenticatedRole(page, "student", "/admin/audit-logs");
  await expect(page.getByRole("alert", { name: /access denied/i })).toContainText("The route /admin/audit-logs is not available to that role.");
  await expect(page.getByRole("region", { name: /REQ-203 admin console/i })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Audit Logs$/ })).toHaveCount(0);
  await expect(page.getByRole("region", { name: /REQ-540 role-based admin console unauthorized-route evidence/i })).toContainText("REQ-540:unauthorized-admin-route-denial");
});

test("student can review coaching reports", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /coaching reports/i }).click();

  await expect(page).toHaveURL(/\/student\/coaching-reports$/);
  const reports = page.getByRole("region", { name: /REQ-120 REQ-270 coaching reports/i });
  await expect(reports).toBeVisible();
  await expect(reports).toContainText("1 available");
  await expect(reports).toContainText("Learning, resource, support, and study actions");
  await expect(reports).toContainText("Competencies needing work");

  const detail = page.getByRole("article", { name: /cloud architecture coaching report detail/i });
  await expect(detail).toBeVisible();
  await expect(detail).toContainText("Evaluator feedback is available for the Cloud Architecture performance task.");
  await expect(detail).toContainText("Resilient architecture pattern is clearly justified");
  await expect(detail).toContainText("Clarify data-tier failure modes");
  await expect(detail).toContainText("Cost, reliability, and operations tradeoffs");
  await expect(detail).toContainText("Competency evidence review guide");
  await expect(detail).toContainText("Cloud architecture instructor review");
  await expect(detail).toContainText("Focused revision block");
  await expect(detail).toContainText("Document tradeoffs");
  await expect(detail).toContainText("Secure test items, answer keys, and restricted prompts are excluded");

  const traceEvidence = page.getByRole("region", { name: /REQ-120 REQ-270 coaching report trace evidence/i });
  await expect(traceEvidence).toBeVisible();
  await expect(traceEvidence).toContainText("REQ-270:coaching-reports-workflow");
  await expect(traceEvidence).toContainText("REQ-120:coaching-report-screen");
  await expect(traceEvidence).toContainText("REQ-120:student-coaching-actions");
  await expect(traceEvidence).toContainText("REQ-120:competency-impact");
  await expect(traceEvidence).toContainText("REQ-122:competency-improvement-areas");
  await expect(traceEvidence).toContainText("REQ-123:coaching-report-recommendations");
  await expect(traceEvidence).toContainText("REQ-120:restricted-content-guard");

  await page.getByRole("button", { name: /open course workspace/i }).click();
  await expect(page).toHaveURL(/\/student\/courses\/cloud-architecture$/);
  await expect(page.getByRole("heading", { name: /course workspace: cloud architecture/i })).toBeVisible();
});

test("student can request self-paced acceleration after proving readiness", async ({ page }) => {
  await openStudentCourses(page);
  await expect(page.getByRole("heading", { name: /self-paced acceleration/i })).toBeVisible();
  await expect(page.getByText(/Prior knowledge check/i)).toBeVisible();
  await expect(page.getByText(/Pre-assessment or performance task can open immediately/i)).toBeVisible();
  await page.getByRole("button", { name: /request course acceleration/i }).click();
  await expect(page.getByText(/Mentor review requested/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /acceleration requested/i }).first()).toBeDisabled();

  await switchAuthenticatedRole(page, "admin");
  await page.getByRole("link", { name: /platform health/i }).click();
  await expect(page.getByText("degree_plan.acceleration_requested", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("student:Avery - course:cloud-operations", { exact: true }).first()).toBeVisible();
  const history = page.getByRole("region", { name: /REQ-054 degree plan change history/i });
  await expect(history).toBeVisible();
  await expect(history.getByText("REQ-054:degree-plan-change-ledger", { exact: true })).toBeVisible();
  await expect(history.getByText("2026-07-02T15:18:00Z", { exact: true })).toBeVisible();
  await expect(history.getByText(/Reason: Student requested an eligible course add/i)).toBeVisible();
  await expect(history.getByText("Cloud Deployment and Operations | Planned | Next term", { exact: true }).first()).toBeVisible();
  await expect(history.getByText("Cloud Deployment and Operations | Planned | Current term acceleration | request Pending", { exact: true }).first()).toBeVisible();
});

test("student can request an eligible course add after planned term work is complete", async ({ page }) => {
  await openStudentCourses(page);
  const addRequest = page.getByRole("region", { name: /REQ-052 eligible course add request/i });
  await expect(addRequest).toBeVisible();
  await expect(addRequest).toContainText("Planned term work complete");
  await expect(addRequest).toContainText("Cloud Deployment and Operations can be requested for the current term");
  await expect(addRequest).toContainText("Required planned work is complete");
  await expect(addRequest.getByText("REQ-052:planned-term-complete", { exact: true })).toBeVisible();
  await expect(addRequest.getByText("REQ-052:eligible-course-add-request", { exact: true })).toBeVisible();

  await addRequest.getByRole("button", { name: /request course add/i }).click();
  await expect(addRequest.getByRole("button", { name: /course add requested/i })).toBeDisabled();

  await switchAuthenticatedRole(page, "admin");
  await expect(page.getByText("degree_plan.acceleration_requested", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("student:Avery - course:cloud-operations", { exact: true }).first()).toBeVisible();
});

test("student self-enrollment is blocked when policy gates fail", async ({ page }) => {
  await openStudentCourses(page);
  const prevention = page.getByRole("region", { name: /REQ-055 self-enrollment policy prevention/i });

  await expect(prevention).toBeVisible();
  await expect(prevention).toContainText("Managing Cloud Security cannot be self-enrolled");
  await expect(prevention).toContainText("Linux Foundations prerequisite evidence is still blocked");
  await expect(prevention).toContainText("Blocked current-term requirements cannot be self-enrolled");
  await expect(prevention).toContainText("mentor or academic operations administrator must clear");
  await expect(prevention.getByRole("button", { name: /self-enrollment blocked/i })).toBeDisabled();
  await expect(prevention.getByText("REQ-055:prerequisite-policy", { exact: true })).toBeVisible();
  await expect(prevention.getByText("REQ-055:program-rules", { exact: true })).toBeVisible();
  await expect(prevention.getByText("REQ-055:academic-policy", { exact: true })).toBeVisible();
});

test("mentor can approve acceleration requests", async ({ page }) => {
  await openStudentCourses(page);
  await page.getByRole("button", { name: /request course acceleration/i }).click();
  await switchAuthenticatedRole(page, "mentor");

  const workbench = page.getByRole("region", { name: /REQ-128 mentor workbench/i });
  await expect(workbench).toBeVisible();
  await expect(workbench.getByRole("heading", { name: /^mentor workbench$/i })).toBeVisible();
  await expect(workbench).toContainText("Pending requests");
  await expect(workbench).toContainText("Inactive learners");
  await expect(workbench).toContainText("Open cases");
  await expect(workbench).toContainText("REQ-128:mentor-workbench-screen");
  await expect(workbench).toContainText("REQ-128:learner-priority-triage");
  await expect(workbench).toContainText("REQ-128:mentor-action-queue");
  await expect(workbench).toContainText("REQ-128:assigned-learner-context");

  const targetValidation = page.getByRole("region", { name: /REQ-498 mentor workbench/i });
  await expect(targetValidation).toBeVisible();
  await expect(targetValidation).toContainText("Mentor workbench target validation");
  await expect(targetValidation).toContainText("Target validation passed");
  await expect(targetValidation).toContainText("REQ-498:mentor-workbench");
  await expect(targetValidation).toContainText("REQ-498:role-scoped-mentor-workbench");
  await expect(targetValidation).toContainText("REQ-498:target-validation");

  const progressIntervention = page.getByRole("region", { name: /REQ-524 mentor progress intervention/i });
  await expect(progressIntervention).toBeVisible();
  await expect(progressIntervention).toContainText("Student progress and intervention");
  await expect(progressIntervention).toContainText("2 interventions needed");
  await expect(progressIntervention).toContainText("REQ-524:mentor-student-progress");
  await expect(progressIntervention).toContainText("REQ-524:mentor-intervention-action");
  await expect(progressIntervention).toContainText("REQ-524:target-validation");
  const taylorProgress = progressIntervention.getByRole("article", { name: /taylor kim progress intervention/i });
  await expect(taylorProgress.getByRole("progressbar", { name: /taylor kim degree progress/i })).toHaveAttribute("aria-valuetext", "8% in progress");
  await expect(taylorProgress).toContainText("No activity for 9 days and eligibility review blocks assessment progress.");
  await taylorProgress.getByRole("button", { name: /create intervention/i }).click();
  await expect(progressIntervention.getByRole("status")).toContainText("Intervention queued for Taylor Kim.");

  const roster = page.getByRole("region", { name: /REQ-129 assigned student roster/i });
  await expect(roster).toBeVisible();
  await expect(roster.getByRole("heading", { name: /mentor roster/i })).toBeVisible();
  await expect(roster).toContainText("Assigned student roster for Morgan Lee");
  await expect(roster).toContainText("Avery Johnson");
  await expect(roster).toContainText("Sam Rivera");
  await expect(roster).toContainText("Taylor Kim");
  await expect(roster.getByText("Urgent outreach", { exact: true })).toHaveCount(2);
  await expect(roster.getByRole("group", { name: /sam rivera roster row - urgent outreach/i })).toContainText("Retake approval and objective assessment window closes in 2 days");
  await expect(roster.getByRole("group", { name: /taylor kim roster row - urgent outreach/i })).toContainText("Inactive 9 days with mentor intervention due today");
  await expect(roster).toContainText("REQ-129:assigned-student-roster");
  await expect(roster).toContainText("REQ-129:roster-review-controls");
  await expect(roster).toContainText("REQ-136:urgent-outreach-highlights");
  await expect(roster).toContainText("Showing 1-2 of 3 mentor rows");
  await expect(roster).toContainText("REQ-597:staff-roster-pagination");
  await expect(roster).toContainText("REQ-597:target-validation");
  await expect(roster.getByRole("group", { name: /sam rivera roster row - urgent outreach/i }).getByRole("button", { name: /open 360 view/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-131 360-degree student view/i })).toBeHidden();

  await roster.getByRole("group", { name: /sam rivera roster row - urgent outreach/i }).getByRole("button", { name: /open 360 view/i }).click();
  const student360 = page.getByRole("region", { name: /REQ-131 360-degree student view/i });
  await expect(student360).toBeVisible();
  await expect(student360).toContainText("360-degree student view");
  await expect(student360).toContainText("Term planning");
  await expect(student360).toContainText("Assessment attempts");
  const mentorReports = page.getByRole("region", { name: /REQ-125 mentor authorized coaching reports/i });
  await expect(mentorReports).toBeVisible();
  await expect(mentorReports).toContainText("Cloud Architecture coaching report");

  await page.getByRole("link", { name: /^Requests$/i }).click();
  const planningApprovals = page.getByRole("region", { name: /REQ-532 mentor term planning and acceleration approvals/i });
  await expect(planningApprovals).toBeVisible();
  await expect(planningApprovals).toContainText("Mentor term planning and acceleration approvals");
  await expect(planningApprovals).toContainText("Target validation passed");
  await expect(planningApprovals).toContainText("Pending approvals");
  await expect(planningApprovals).toContainText("Term-plan courses");
  await expect(planningApprovals).toContainText("Approve / reject / modify");
  await expect(planningApprovals).toContainText("REQ-532:mentor-term-planning-acceleration-approvals");
  await expect(planningApprovals).toContainText("REQ-532:target-validation");

  const accelerationReview = page.getByRole("region", { name: /REQ-053 mentor acceleration request review/i });
  await expect(accelerationReview).toBeVisible();
  await expect(accelerationReview).toContainText("Cloud Deployment and Operations");
  await accelerationReview.getByRole("button", { name: /approve acceleration request/i }).click();
  await expect(accelerationReview).toContainText("Approved");

  const termPlan = page.getByRole("region", { name: /REQ-250 authorized mentor term plan modification/i });
  await expect(termPlan).toBeVisible();
  await termPlan.locator("select").nth(1).selectOption("In Review");
  await termPlan.locator("input").first().fill("Jul 10");
  await termPlan.locator("textarea").fill("Review revised performance assessment evidence before sequencing next course.");
  await termPlan.getByRole("button", { name: /save term plan modification/i }).click();
  await expect(termPlan.getByRole("status")).toContainText("Term plan modification saved");

  await page.getByRole("link", { name: /^Outreach$/i }).click();
  const tasks = page.getByRole("region", { name: /REQ-135 mentor follow-up tasks/i });
  await expect(tasks).toBeVisible();
  await expect(tasks.getByRole("heading", { name: /^follow-up tasks$/i })).toBeVisible();
  await expect(tasks).toContainText("Review revised failure-mode evidence");
  await expect(tasks).toContainText("REQ-135:mentor-follow-up-tasks");
  await expect(tasks).toContainText("REQ-135:follow-up-task-validation");
  await tasks.locator("select").first().selectOption("Sam Rivera");
  await tasks.locator("input").first().fill("Schedule Linux OA readiness follow-up");
  await tasks.locator("input[type='date']").fill("2026-07-10");
  await tasks.locator("select").nth(1).selectOption("High");
  await tasks.locator("textarea").fill("Confirm practice results and unblock the OA window.");
  await tasks.getByRole("button", { name: /create follow-up task/i }).click();
  await expect(tasks).toContainText("Schedule Linux OA readiness follow-up");
  await expect(tasks).toContainText("Sam Rivera");

  await page.getByRole("link", { name: /^Roster$/i }).click();
  await expect(page.getByRole("region", { name: /REQ-532 mentor term planning and acceleration approvals/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-053 mentor acceleration request review/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-250 authorized mentor term plan modification/i })).toBeHidden();
});

test("student can review the dedicated Degree Plan screen", async ({ page }) => {
  await page.goto("/student/degree-plan");
  await expect(page.getByRole("heading", { name: /^degree plan$/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-048 degree plan screen/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /program map/i })).toBeVisible();
  await expect(page.getByText(/Competency units completed/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-048 degree plan screen/i }).getByText(/Current term load/i)).toBeVisible();
  await expect(page.getByText(/Acceleration target/i)).toBeVisible();

  const requirements = page.getByRole("region", { name: /degree plan requirements/i });
  await expect(requirements).toBeVisible();
  await expect(requirements).toContainText("Network and Security Foundations");
  await expect(requirements).toContainText("Linux Foundations");
  await expect(requirements).toContainText("Managing Cloud Security");
  await expect(requirements).toContainText("Cloud Deployment and Operations");
  await expect(requirements).toContainText("Data Management Foundations");
  await expect(requirements.getByText("REQ-048:requirement-status", { exact: true })).toBeVisible();
  await expect(requirements.getByText("REQ-048:blocker-actions", { exact: true })).toBeVisible();
  await expect(requirements.getByText("REQ-048:completion-planning", { exact: true })).toBeVisible();
  await expect(requirements.getByText("REQ-049:grouped-degree-plan", { exact: true })).toBeVisible();
  await expect(requirements.getByText("REQ-049:course-group-detail", { exact: true })).toBeVisible();
  await expect(requirements.getByText("REQ-050:per-course-contribution", { exact: true })).toBeVisible();
  await expect(requirements.getByText("REQ-050:course-workspace-impact", { exact: true })).toBeVisible();

  const groupedPlan = page.getByRole("region", { name: /REQ-049 grouped full degree plan/i });
  await groupedPlan.scrollIntoViewIfNeeded();
  await expect(groupedPlan).toBeVisible();
  await expect(groupedPlan.getByRole("region", { name: /completed courses/i })).toContainText("Network and Security Foundations");
  await expect(groupedPlan.getByRole("region", { name: /completed courses/i })).toContainText("15% of program");
  await expect(groupedPlan.getByRole("region", { name: /in-progress courses/i })).toContainText("Linux Foundations");
  await expect(groupedPlan.getByRole("region", { name: /in-progress courses/i })).toContainText("Cloud Architecture");
  await expect(groupedPlan.getByRole("region", { name: /in-progress courses/i })).toContainText("20% of program");
  await expect(groupedPlan.getByRole("region", { name: /planned courses/i })).toContainText("Cloud Deployment and Operations");
  await expect(groupedPlan.getByRole("region", { name: /blocked courses/i })).toContainText("Managing Cloud Security");
  await expect(groupedPlan.getByRole("region", { name: /remaining courses/i })).toContainText("Data Management Foundations");
  const credentialIngestion = page.getByRole("region", { name: /REQ-550 external credential ingestion evidence/i });
  await credentialIngestion.scrollIntoViewIfNeeded();
  await expect(credentialIngestion).toContainText("External credential ingestion");
  await expect(credentialIngestion).toContainText("AWS Certified Cloud Practitioner");
  await expect(credentialIngestion).toContainText("Amazon Web Services via Credly");
  await expect(credentialIngestion).toContainText("National Student Clearinghouse via National Student Clearinghouse");
  await expect(credentialIngestion).toContainText("Issuer signature verified: Passed");
  await expect(credentialIngestion).toContainText("Duplicate check: Passed");
  await expect(credentialIngestion).toContainText("REQ-550:external-credential-ingestion");
  await expect(credentialIngestion).toContainText("REQ-550:target-validation");
  await expect(credentialIngestion).toContainText("REQ-550:trace-evidence");

  const competencyGraph = page.getByRole("region", { exact: true, name: "REQ-057 competency graph" });
  await competencyGraph.scrollIntoViewIfNeeded();
  await expect(competencyGraph).toBeVisible();
  await expect(competencyGraph).toContainText("Network security foundations");
  await expect(competencyGraph).toContainText("Cloud deployment automation");
  await expect(competencyGraph).toContainText("Design resilient workloads, Select managed services, Apply least privilege, Monitor incidents");
  const competencyProgress = competencyGraph.getByRole("region", { name: /REQ-253 competency progress/i });
  await expect(competencyProgress).toBeVisible();
  await expect(competencyProgress).toContainText("1 of 8 competencies demonstrated");
  await expect(competencyProgress).toContainText("Cloud Architecture");
  await expect(competencyProgress).toContainText("Evidence under review");
  await expect(competencyProgress).toContainText("Target validation Passed");
  await expect(competencyProgress.getByText("REQ-253:competency-progress", { exact: true })).toBeVisible();
  await expect(competencyProgress.getByText("REQ-253:competency-target-validation", { exact: true })).toBeVisible();
  const plainLanguageProgress = competencyGraph.getByRole("region", { name: /REQ-065 plain-language competency progress/i });
  await expect(plainLanguageProgress).toBeVisible();
  await expect(plainLanguageProgress).toContainText("Competency progress in plain language");
  await expect(plainLanguageProgress).toContainText("Finish Manage users first");
  await expect(plainLanguageProgress.getByText("REQ-065:plain-language-progress", { exact: true })).toBeVisible();
  await expect(plainLanguageProgress.getByText("REQ-065:competency-next-step", { exact: true })).toBeVisible();
  await expect(competencyGraph.getByText("REQ-057:competency-nodes", { exact: true })).toBeVisible();
  await expect(competencyGraph.getByText("REQ-057:competency-relationships", { exact: true })).toBeVisible();
  await expect(competencyGraph.getByText("REQ-057:competency-status", { exact: true })).toBeVisible();
  await expect(competencyGraph.getByText("REQ-061:competency-state-display", { exact: true })).toBeVisible();

  const blockers = page.getByRole("region", { name: /degree plan blockers/i });
  await expect(blockers).toBeVisible();
  await expect(blockers).toContainText("Complete Linux Foundations");
  await expect(blockers).toContainText("Owner: Student and mentor");
  await blockers.getByRole("button", { name: /review requirement/i }).click();
  await expect(page).toHaveURL(/\/student\/courses\/security$/);
  await expect(page.getByRole("heading", { name: /course workspace: managing cloud security/i })).toBeVisible();
});

test("student dashboard supports desktop and mobile screenshot review", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/student");
  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeVisible();
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /next best action/i })).toBeVisible();
  await expect(page.getByText(/submit performance assessment/i)).toBeVisible();
  const dashboardTraceEvidence = page.getByRole("region", { name: /REQ-039, REQ-229, REQ-491, and REQ-613 student dashboard trace evidence/i });
  await expect(dashboardTraceEvidence).toBeVisible();
  const dashboardScreenEvidence = page.getByRole("region", { name: /REQ-229 dashboard screen trace evidence/i });
  await expect(dashboardScreenEvidence).toBeVisible();
  await expect(dashboardScreenEvidence).toContainText("Dashboard screen requirement");
  await expect(dashboardScreenEvidence).toContainText("REQ-229:dashboard-landing-screen");
  await expect(dashboardScreenEvidence).toContainText("REQ-229:dashboard-action-routing");
  await expect(dashboardScreenEvidence).toContainText("REQ-229:dashboard-trace-coverage");
  await expect(dashboardTraceEvidence).toContainText("REQ-039:progress-summary");
  await expect(dashboardTraceEvidence).toContainText("REQ-039:next-best-action");
  await expect(dashboardTraceEvidence).toContainText("REQ-039:course-plan-access");
  await expect(dashboardTraceEvidence).toContainText("REQ-039:support-context");
  await expect(dashboardTraceEvidence).toContainText("REQ-491:student-dashboard");
  await expect(dashboardTraceEvidence).toContainText("REQ-491:target-validation");
  await expect(page.getByRole("region", { name: /REQ-040 current term course summary/i })).toBeVisible();
  await expect(page.getByText("REQ-040:term-dates", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-040:course-status-counts", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i })).toBeVisible();
  await expect(page.getByText("REQ-044:blockers-above-lower-priority", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-044:academic-operational-blockers", { exact: true })).toBeVisible();
  await page.screenshot({ fullPage: true, path: testInfo.outputPath("student-dashboard-desktop.png") });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/student");
  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeVisible();
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-040 current term course summary/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i })).toBeVisible();
  await page.screenshot({ fullPage: true, path: testInfo.outputPath("student-dashboard-mobile.png") });
});

test("student mobile app shell exposes role-scoped native tabs for REQ-542", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/student");

  const nativeMobile = page.getByRole("region", { name: /REQ-542 native mobile app/i });
  await expect(nativeMobile).toBeVisible();
  await expect(nativeMobile).toContainText("Student mobile workspace");
  await expect(nativeMobile).toContainText("Target validation passed");
  await expect(nativeMobile).toContainText("REQ-542:native-mobile-student-shell");
  await expect(nativeMobile).toContainText("REQ-542:shared-mobile-api-contract");
  await expect(nativeMobile).toContainText("REQ-541:mobile-ready-api-contract");
  await expect(nativeMobile).toContainText("REQ-542:target-validation");

  const mobileTabs = page.getByRole("navigation", { name: /REQ-542 native mobile tab bar/i });
  await expect(mobileTabs).toBeVisible();
  await expect(mobileTabs.getByRole("link", { name: /^Home$/i })).toHaveAttribute("href", "/student");
  await expect(mobileTabs.getByRole("link", { name: /^Courses$/i })).toHaveAttribute("href", "/student/courses");
  await expect(mobileTabs.getByRole("link", { name: /^Assessments$/i })).toHaveAttribute("href", "/student/assessments");
  await expect(mobileTabs.getByRole("link", { name: /^Notifications$/i })).toHaveAttribute("href", "/student/notifications");
  await expect(mobileTabs.getByRole("link", { name: /^Support$/i })).toHaveAttribute("href", "/student/support");
  await expect(mobileTabs.getByRole("link", { name: /^Roster$/i })).toHaveCount(0);
  await expect(mobileTabs.getByRole("link", { name: /^Platform Health$/i })).toHaveCount(0);

  await mobileTabs.getByRole("link", { name: /^Assessments$/i }).click();
  await expect(page).toHaveURL(/\/student\/assessments$/);
  await expect(page.getByRole("region", { name: /^REQ-495 assessment center$/i })).toBeVisible();

  await switchAuthenticatedRole(page, "admin");
  await expect(page.getByRole("navigation", { name: /REQ-542 native mobile tab bar/i })).toHaveCount(0);
});

test("student can open an active course from dashboard and degree plan", async ({ page }) => {
  await openStudentCourses(page);
  await page.getByRole("button", { name: /open course/i }).first().click();
  await expect(page).toHaveURL(/\/student\/courses\/cloud-architecture$/);
  await expect(page.getByRole("heading", { name: /course workspace: cloud architecture/i })).toBeVisible();
  await expect(page.getByText(/learning source: course materials/i)).toBeVisible();
  await expect(page.getByText(/course materials ready/i)).toBeVisible();
  const normalizedContent = page.getByRole("region", { name: /REQ-074 normalized course-content API/i });
  await expect(normalizedContent).toBeVisible();
  await expect(normalizedContent).toContainText("Course materials render through the same course, section, unit, resource, launch, and completion experience");
  await expect(normalizedContent).toContainText("REQ-074:normalized-course-content-api");
  await expect(normalizedContent).toContainText("REQ-074:multiple-provider-content");
  const contentSeparation = page.getByRole("region", { name: /REQ-369 restricted assessment content separation/i });
  await expect(contentSeparation).toBeVisible();
  await expect(contentSeparation).toContainText("Assessment content separation");
  await expect(contentSeparation).toContainText("normal course content only");
  await expect(contentSeparation).toContainText("Target validation Passed");
  await expect(contentSeparation).toContainText("REQ-369:restricted-assessment-content-separated");
  await expect(contentSeparation).toContainText("REQ-369:normal-course-content-only");
  await expect(page.getByText("Cloud Architecture secure item bank")).not.toBeVisible();
  const learningUnitList = page.getByRole("region", { name: /REQ-254 learning unit list/i });
  await expect(learningUnitList).toBeVisible();
  await expect(learningUnitList).toContainText("Learning unit list");
  await expect(learningUnitList).toContainText("Fault domains and recovery objectives");
  await expect(learningUnitList).toContainText("Cost, reliability, and operations tradeoffs");
  await expect(learningUnitList).toContainText("2 units validated");
  await expect(learningUnitList).toContainText("Target validation");
  await expect(learningUnitList).toContainText("Passed");
  await expect(learningUnitList).toContainText("REQ-254:learning-unit-list");
  await expect(learningUnitList).toContainText("REQ-254:learning-unit-target-validation");
  const recommendedUnit = page.getByRole("region", { name: /REQ-255 recommended next learning unit/i });
  await expect(recommendedUnit).toBeVisible();
  await expect(recommendedUnit).toContainText("Recommended next learning unit");
  await expect(recommendedUnit).toContainText("Cost, reliability, and operations tradeoffs");
  await expect(recommendedUnit).toContainText("Architecture assessment rubric");
  await expect(recommendedUnit).toContainText("Target validation");
  await expect(recommendedUnit).toContainText("Passed");
  await expect(recommendedUnit).toContainText("REQ-255:recommended-next-learning-unit");
  await expect(recommendedUnit).toContainText("REQ-255:recommended-unit-target-validation");
  const portalShielding = page.getByRole("region", { name: /REQ-075 portal implementation detail shielding/i });
  await expect(portalShielding).toBeVisible();
  await expect(portalShielding).toContainText("REQ-075:provider-neutral-portal");
  await expect(portalShielding).toContainText("REQ-075:internal-details-hidden");
  const courseWorkspace = page.getByRole("region", { name: /REQ-067 course workspace/i });
  await expect(courseWorkspace).toBeVisible();
  await expect(courseWorkspace).toContainText("Dedicated workspace for Cloud Architecture");
  await expect(courseWorkspace).toContainText("Student course route");
  await expect(courseWorkspace).toContainText("REQ-067:dedicated-course-workspace");
  await expect(courseWorkspace).toContainText("REQ-067:learning-assessment-workspace");
  await expect(courseWorkspace).toContainText("REQ-067:workspace-navigation");
  const courseWorkspaceTarget = page.getByRole("region", { name: /REQ-493 course workspace/i });
  await expect(courseWorkspaceTarget).toBeVisible();
  await expect(courseWorkspaceTarget).toContainText("Course workspace target validation");
  await expect(courseWorkspaceTarget).toContainText("Target validation passed");
  await expect(courseWorkspaceTarget).toContainText("/student/courses/cloud-architecture");
  await expect(courseWorkspaceTarget).toContainText("REQ-493:course-workspace-route");
  await expect(courseWorkspaceTarget).toContainText("REQ-493:learning-assessment-context");
  await expect(courseWorkspaceTarget).toContainText("REQ-493:target-validation");
  const courseDetailOverview = page.getByRole("region", { name: /REQ-069 course detail overview/i });
  await expect(courseDetailOverview).toBeVisible();
  await expect(courseDetailOverview).toContainText("Course detail overview");
  await expect(courseDetailOverview).toContainText("Cloud Architecture overview, competencies, learning resources, assessment requirements, instructor contacts, and progress");
  await expect(courseDetailOverview).toContainText("Learning progress");
  await expect(courseDetailOverview).toContainText("82%");
  await expect(courseDetailOverview).toContainText("91% assessment readiness");
  await expect(courseDetailOverview).toContainText("Competencies");
  await expect(courseDetailOverview).toContainText("Design resilient workloads");
  await expect(courseDetailOverview).toContainText("Learning resources");
  await expect(courseDetailOverview).toContainText("learning units available");
  await expect(courseDetailOverview).toContainText("Assessment requirements");
  await expect(courseDetailOverview).toContainText("Objective, Performance");
  await expect(courseDetailOverview).toContainText("Instructor contact options");
  await expect(courseDetailOverview).toContainText("Course message, Group chat");
  await expect(courseDetailOverview).toContainText("Course overview");
  await expect(courseDetailOverview).toContainText("Apply cloud design patterns");
  await expect(courseDetailOverview).toContainText("Target validation passed");
  await expect(courseDetailOverview).toContainText("REQ-069:course-detail-overview");
  await expect(courseDetailOverview).toContainText("REQ-069:target-validation");
  await expect(page.getByRole("heading", { name: /learning resources/i })).toBeVisible();
  await expect(page.getByText("Rubric resource available in course materials")).toBeVisible();
  await expect(page.getByText(/Open edX/i)).not.toBeVisible();
  await expect(page.getByText("course-v1:WGU+D338+2026_T2")).not.toBeVisible();
  await expect(page.getByText("block-v1:WGU+D338+2026_T2+type@html+block@architecture-rubric")).not.toBeVisible();
  await expect(page.getByRole("heading", { name: /assessment requirements/i })).toBeVisible();
  const activeCourseAssessments = page.getByRole("region", { name: /REQ-086 all required assessments for active course/i });
  await expect(activeCourseAssessments).toBeVisible();
  await expect(activeCourseAssessments).toContainText("2 required assessments for Cloud Architecture");
  await expect(activeCourseAssessments).toContainText("2 total for this active course");
  await expect(activeCourseAssessments).toContainText("Objective, Performance");
  const learningAndAssessment = page.getByRole("region", { name: /Learning content and assessment requirements/i });
  await expect(learningAndAssessment.getByText("Objective - Architecture concepts checkpoint required before final pass")).toBeVisible();
  await expect(learningAndAssessment.getByText("Performance - Artifacts uploaded")).toBeVisible();
  const activeCourseAssessmentTrace = page.getByRole("region", { name: /REQ-086 active course assessment trace evidence/i });
  await expect(activeCourseAssessmentTrace).toBeVisible();
  await expect(activeCourseAssessmentTrace).toContainText("REQ-086:all-required-assessments");
  await expect(activeCourseAssessmentTrace).toContainText("REQ-086:active-course-assessment-scope");
  const courseContribution = page.getByRole("region", { name: /REQ-050 course program completion contribution/i });
  await expect(courseContribution).toBeVisible();
  await expect(courseContribution).toContainText("This course contributes 20% of B.S. Cloud Computing completion");
  await expect(courseContribution).toContainText("4 of 20 CUs");
  await expect(courseContribution).toContainText("Completing this current-term course adds its full competency-unit share");
  await expect(courseContribution).toContainText("REQ-050:per-course-contribution");
  await expect(courseContribution).toContainText("REQ-050:course-workspace-impact");
  const selectedCourseVisibility = page.getByRole("region", { name: /REQ-051 selected course visibility/i });
  await expect(selectedCourseVisibility).toBeVisible();
  await expect(selectedCourseVisibility).toContainText("Prerequisite");
  await expect(selectedCourseVisibility).toContainText("Cloud Foundations");
  await expect(selectedCourseVisibility).toContainText("Term assignment");
  await expect(selectedCourseVisibility).toContainText("Current term");
  await expect(selectedCourseVisibility).toContainText("Course status");
  await expect(selectedCourseVisibility).toContainText("Ready for Assessment");
  await expect(selectedCourseVisibility).toContainText("Assessment status");
  await expect(selectedCourseVisibility).toContainText("Submitted");
  await expect(selectedCourseVisibility).toContainText("REQ-051:prerequisites");
  await expect(selectedCourseVisibility).toContainText("REQ-051:term-assignments");
  await expect(selectedCourseVisibility).toContainText("REQ-051:course-assessment-status");
  await expect(page.getByRole("heading", { name: /assessment result: sub-1042/i })).toBeVisible();
  await expect(page.getByText(/competency evidence/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /view coaching report/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /instructor support/i })).toBeVisible();
  const instructorContact = page.getByRole("region", { name: /REQ-280 course instructor contact/i });
  await expect(instructorContact).toBeVisible();
  await expect(instructorContact).toContainText("Dr. Elena Park");
  await expect(instructorContact).toContainText("Cloud Architecture rubric question");
  await expect(instructorContact).toContainText("REQ-280:course-context-instructor-contact");
  await expect(instructorContact).toContainText("REQ-280:contact-action-confirmation");
  await instructorContact.getByRole("button", { name: /contact dr\. elena park/i }).click();
  await expect(instructorContact.getByRole("status")).toContainText("Message started for Dr. Elena Park");
  await expect(instructorContact.getByRole("status")).toContainText("Cloud Architecture context attached through Course message");

  await page.getByRole("button", { name: /back to dashboard/i }).click();
  await page.getByRole("button", { name: /open managing cloud security/i }).click();
  await expect(page).toHaveURL(/\/student\/courses\/security$/);
  await expect(page.getByRole("heading", { name: /course workspace: managing cloud security/i })).toBeVisible();
  await expect(page.getByText(/learning source: external course activity/i)).toBeVisible();
  await expect(page.getByText("tool-course:cloud-security-lab:D320")).not.toBeVisible();
  await expect(page.getByText("tool-resource:cloud-security-lab:incident-scenario")).not.toBeVisible();
  const thirdPartyContent = page.getByRole("region", { name: /REQ-074 normalized course-content API/i });
  await expect(thirdPartyContent).toContainText("Course materials render through the same course, section, unit, resource, launch, and completion experience");
  const thirdPartyMetadata = page.getByRole("region", { name: /REQ-078 third-party content metadata normalization/i });
  await expect(thirdPartyMetadata).toBeVisible();
  await expect(thirdPartyMetadata).toContainText("Common content metadata");
  await expect(thirdPartyMetadata).toContainText("Common format");
  await expect(thirdPartyMetadata).toContainText("REQ-078:common-content-metadata");
  await expect(thirdPartyMetadata).toContainText("REQ-078:third-party-content-metadata-normalized");
  const contentCompetencyMap = page.getByRole("region", { name: /REQ-079 content item competency mapping/i });
  await expect(contentCompetencyMap).toBeVisible();
  await expect(contentCompetencyMap).toContainText("Content competency map");
  await expect(contentCompetencyMap).toContainText("Incident response scenario");
  await expect(contentCompetencyMap).toContainText("Monitor incidents");
  await expect(contentCompetencyMap).toContainText("REQ-079:content-item-competency-map");
  await expect(contentCompetencyMap).toContainText("REQ-079:provider-neutral-content-competencies");
  const externalLaunch = page.getByRole("region", { name: /REQ-080 external tool launch and deep linking/i });
  await expect(externalLaunch).toBeVisible();
  await expect(externalLaunch).toContainText("External tool launch");
  await expect(externalLaunch).toContainText("LTI/deep link");
  await expect(externalLaunch).toContainText("LTI 1.3 resource launch from resource card.");
  await expect(externalLaunch).toContainText("Learner context: security / incident-scenario / Learner");
  await expect(externalLaunch).toContainText("REQ-080:lti-or-deep-link-launch");
  await expect(externalLaunch).toContainText("REQ-080:launch-validation");
  await expect(page.getByText("https://tools.example/resource/incident-scenario")).not.toBeVisible();
  await expect(page.getByText("tool-resource:cloud-security-lab:incident-scenario")).not.toBeVisible();
  const launchExperiences = page.getByRole("region", { name: /REQ-308 launch URLs and embedded experiences/i });
  await expect(launchExperiences).toBeVisible();
  await expect(launchExperiences).toContainText("Launch experience support");
  await expect(launchExperiences).toContainText("Embedded experiences");
  await expect(launchExperiences).toContainText("Incident response scenario embedded learning activity");
  await expect(launchExperiences).toContainText("allow-forms, allow-scripts, allow-same-origin");
  await expect(launchExperiences).toContainText("REQ-308:launch-url-support");
  await expect(launchExperiences).toContainText("REQ-308:embedded-experience-support");

  await page.getByRole("button", { name: /back to dashboard/i }).click();
  await page.getByRole("button", { name: /open linux foundations/i }).click();
  await expect(page).toHaveURL(/\/student\/courses\/linux-foundations$/);
  await expect(page.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeVisible();
  const coursewareLaunch = page.getByRole("region", { name: /REQ-261 student courseware launch/i });
  await expect(coursewareLaunch).toBeVisible();
  await expect(coursewareLaunch).toContainText("Courseware launch");
  await expect(coursewareLaunch).toContainText("Launch ready");
  await expect(coursewareLaunch).toContainText("Ready to launch");
  await expect(coursewareLaunch).toContainText("Signed, context-bound, return URL allowed");
  await expect(coursewareLaunch).toContainText("REQ-261:student-courseware-launch-action");
  await expect(coursewareLaunch).toContainText("REQ-261:launch-readiness-confirmation");
  const launchCourseware = coursewareLaunch.getByRole("link", { name: /launch courseware content for linux foundations/i });
  await expect(launchCourseware).toHaveAttribute("target", "_blank");
  await launchCourseware.evaluate((node: HTMLAnchorElement) => {
    node.addEventListener("click", (event) => event.preventDefault(), { capture: true, once: true });
    node.click();
  });
  await expect(coursewareLaunch).toContainText("Courseware launch recorded");
  await page.getByRole("button", { name: /start unit/i }).click();
  await page.getByRole("button", { name: /complete unit/i }).click();
  const firstResourceAction = page.getByRole("button", { name: /view resource/i }).first();
  await firstResourceAction.scrollIntoViewIfNeeded();
  await firstResourceAction.evaluate((element: HTMLElement) => element.click());
  const practiceAction = page.getByRole("button", { name: /attempt practice/i });
  await practiceAction.scrollIntoViewIfNeeded();
  await practiceAction.evaluate((element: HTMLElement) => element.click());
  await switchAuthenticatedRole(page, "admin");
  await page.getByRole("link", { name: /platform health/i }).click();
  const eventStream = page.getByRole("heading", { name: /canonical event stream/i }).locator("..");
  await expect(eventStream).toContainText("course.opened");
  await expect(eventStream).toContainText("learning_unit.started");
  await expect(eventStream).toContainText("learning_unit.completed");
  await expect(eventStream).toContainText("resource.viewed");
  await expect(eventStream).toContainText("practice_activity.attempted");
});

test("student can use the learning content gateway", async ({ page }) => {
  await page.goto("/student/content-gateway");

  await expect(page.getByRole("heading", { name: /^content gateway$/i })).toBeVisible();
  const gateway = page.getByRole("region", { name: /REQ-076 learning content gateway$/i });
  await expect(gateway).toBeVisible();
  await expect(gateway).toContainText("Learning Content Gateway");
  await expect(gateway).toContainText("provider-neutral gateway");
  await expect(gateway).toContainText("Gateway courses");
  await expect(gateway).toContainText("Learning resources");
  await expect(gateway).toContainText("Provider-neutral");
  await expect(gateway).toContainText("LTI/deep links stay inside the gateway");

  const materials = page.getByRole("region", { name: /gateway course materials/i });
  await expect(materials).toBeVisible();
  await expect(materials).toContainText("Cloud Architecture");
  await expect(materials).toContainText("Linux Foundations");
  await expect(materials).toContainText("Managing Cloud Security");
  await expect(materials).toContainText("Course materials");
  await expect(materials).toContainText("External course activity");
  await expect(materials).toContainText("LTI 1.3 launch ready");
  await expect(page.getByText("Open edX")).not.toBeVisible();
  await expect(page.getByText("course-v1:WGU+D338+2026_T2")).not.toBeVisible();
  await expect(page.getByText("tool-course:cloud-security-lab:D320")).not.toBeVisible();

  const traceEvidence = page.getByRole("region", { name: /REQ-076 learning content gateway trace evidence/i });
  await expect(traceEvidence).toBeVisible();
  await expect(traceEvidence).toContainText("REQ-076:learning-content-gateway-screen");
  await expect(traceEvidence).toContainText("REQ-076:gateway-backed-course-access");

  await materials.getByRole("button", { name: /open materials/i }).nth(1).click();
  await expect(page).toHaveURL(/\/student\/courses\/linux-foundations$/);
  await expect(page.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeVisible();
});

test("student can use the dedicated Assessment Center screen", async ({ page }) => {
  await page.goto("/student/assessments");

  await expect(page.getByRole("heading", { name: /^assessments$/i })).toBeVisible();
  const center = page.getByRole("region", { exact: true, name: "REQ-495 assessment center" });
  await expect(center).toBeVisible();
  await expect(center).toContainText("Assessment center");
  await expect(center).toContainText("Track assessment readiness, submissions, evaluator feedback, and issue resolution");
  await expect(center).toContainText("1 ready");
  await expect(center).toContainText("2 submitted");
  await expect(center).toContainText("2 issues");
  const assessmentStatusBadges = center.getByRole("region", { name: /REQ-442 assessment status badge/i });
  await expect(assessmentStatusBadges).toContainText("Assessment status badges");
  await expect(assessmentStatusBadges).toContainText("canonical status as an accessible badge");
  await expect(center.getByLabel(/Linux Foundations assessment status: Eligible/i)).toBeVisible();
  await expect(center.getByLabel(/Cloud Architecture assessment status: Submitted/i)).toBeVisible();
  await expect(assessmentStatusBadges).toContainText("REQ-442:assessment-status-badge");
  await expect(assessmentStatusBadges).toContainText("REQ-442:target-validation");
  const typeCatalog = center.getByRole("region", { name: /REQ-087 assessment type catalog/i });
  await expect(typeCatalog).toContainText("Objective");
  await expect(typeCatalog).toContainText("Performance");
  await expect(typeCatalog).toContainText("Pre-assessment");
  await expect(typeCatalog).toContainText("Certification");
  await expect(typeCatalog).toContainText("Lab");
  await expect(typeCatalog).toContainText("External vendor assessment");
  await expect(center).toContainText("REQ-087:target-validation");
  const resultStates = center.getByRole("region", { name: /REQ-091 assessment result state catalog/i });
  await expect(resultStates).toContainText("Scheduled");
  await expect(resultStates).toContainText("Submitted");
  await expect(resultStates).toContainText("In Review");
  await expect(resultStates).toContainText("Passed");
  await expect(resultStates).toContainText("Not Passed");
  await expect(resultStates).toContainText("Revision Needed");
  await expect(resultStates).toContainText("Appealed");
  await expect(resultStates).toContainText("Closed");
  const outcomeSignals = center.getByRole("region", { name: /REQ-124 official results and readiness signals/i });
  await expect(outcomeSignals).toContainText("Official result");
  await expect(outcomeSignals).toContainText("Readiness signal");
  await expect(outcomeSignals).toContainText("Can update competency and course completion");
  await expect(outcomeSignals).toContainText("Does not complete competency or course state");
  await expect(outcomeSignals).toContainText("Pre-assessment readiness signal");
  await expect(outcomeSignals).toContainText("Practice activity readiness signal");
  await expect(outcomeSignals).toContainText("REQ-124:official-result-readiness-distinction");
  const assessmentSupport = center.getByRole("region", { name: /REQ-281 assessment support/i });
  await expect(assessmentSupport).toContainText("Assessment support");
  await expect(assessmentSupport).toContainText("Eligibility and prerequisite support");
  await expect(assessmentSupport).toContainText("Scheduling and proctoring support");
  await expect(assessmentSupport).toContainText("Submission and feedback support");
  await expect(assessmentSupport).toContainText("Target validation passed");
  await expect(assessmentSupport).toContainText("Assessment Center support request with course, assessment, eligibility status");
  await expect(assessmentSupport).toContainText("Assessment operations receives blocked vendor or proctoring cases");
  await expect(assessmentSupport).toContainText("REQ-281:assessment-support-routing");
  await expect(assessmentSupport).toContainText("REQ-281:assessment-support-target-validation");
  await expect(center).toContainText("Linux Foundations");
  await expect(center).toContainText("Pre-assessment completed");
  const eligibilityStatus = center.getByRole("region", { name: /REQ-266 eligibility status/i });
  await expect(eligibilityStatus).toContainText("Eligibility status");
  await expect(eligibilityStatus).toContainText("one eligibility status set before scheduling, submission, or issue resolution");
  await expect(eligibilityStatus).toContainText("Eligible");
  await expect(eligibilityStatus).toContainText("Conditionally eligible");
  await expect(eligibilityStatus).toContainText("Not eligible");
  await expect(eligibilityStatus).toContainText("Linux Foundations - Objective");
  await expect(eligibilityStatus).toContainText("Cloud Architecture - Objective");
  await expect(eligibilityStatus).toContainText("Managing Cloud Security - Performance");
  await expect(eligibilityStatus.getByText("REQ-266:eligibility-status", { exact: true }).first()).toBeVisible();
  const readiness = center.getByRole("region", { name: /REQ-258 assessment readiness/i });
  await expect(readiness).toContainText("Assessment readiness");
  await expect(readiness).toContainText("See whether each assessment is ready, pending evidence, or blocked");
  await expect(readiness).toContainText("Linux Foundations");
  await expect(readiness).toContainText("Ready");
  await expect(readiness).toContainText("Assessment readiness passed; scheduling is enabled.");
  await expect(readiness).toContainText("Cloud Architecture");
  await expect(readiness).toContainText("Pending evidence");
  await expect(readiness).toContainText("Rubric criteria coverage confirmation");
  await expect(readiness).toContainText("Managing Cloud Security");
  await expect(readiness).toContainText("Blocked");
  await expect(readiness).toContainText("Assessment readiness blocked by missing prerequisite evidence");
  await expect(readiness.getByText("REQ-258:assessment-readiness", { exact: true }).first()).toBeVisible();
  await expect(readiness.getByText("REQ-263:student-assessment-readiness-visibility", { exact: true }).first()).toBeVisible();
  await expect(readiness).toContainText("Student assessment readiness visibility");
  const beforeAssessmentChecklist = center.getByRole("region", { name: /REQ-275 before assessment checklist/i });
  await expect(beforeAssessmentChecklist).toContainText("Before assessment checklist");
  await expect(beforeAssessmentChecklist).toContainText("Understand what must happen before each assessment");
  await expect(beforeAssessmentChecklist).toContainText("Must happen before assessment");
  await expect(beforeAssessmentChecklist).toContainText("Complete the pre-assessment");
  await expect(beforeAssessmentChecklist).toContainText("Nothing else before assessment");
  await expect(beforeAssessmentChecklist).toContainText("Confirm rubric criteria coverage");
  await expect(beforeAssessmentChecklist).toContainText("Provide Linux Foundations prerequisite evidence");
  await expect(beforeAssessmentChecklist.getByText("REQ-275:before-assessment-understanding", { exact: true }).first()).toBeVisible();
  const eligibleActions = center.getByRole("region", { name: /REQ-276 eligible assessment actions/i });
  await expect(eligibleActions).toContainText("Eligible assessment actions");
  await expect(eligibleActions).toContainText("Students can schedule objective assessments or upload performance assessment artifacts");
  await expect(eligibleActions.getByLabel(/Linux Foundations eligible schedule action/i)).toContainText("Schedule enabled");
  await expect(eligibleActions.getByLabel(/Cloud Architecture eligible submit action/i)).toContainText("Submit enabled");
  await expect(eligibleActions).toContainText("Assessment eligibility");
  await expect(eligibleActions).toContainText("Submission eligibility");
  await expect(eligibleActions).toContainText("Validated artifact package submission to evaluator-ready state update");
  await expect(eligibleActions).toContainText("target 1500 ms");
  await expect(eligibleActions).toContainText("observed p95 820 ms");
  await expect(eligibleActions).toContainText("REQ-605:performance-assessment-submission");
  await expect(eligibleActions).toContainText("REQ-605:target-validation");
  await expect(eligibleActions).toContainText("REQ-605:trace-evidence");
  await expect(eligibleActions).toContainText("REQ-276:eligible-assessment-action");
  await expect(eligibleActions).toContainText("REQ-276:schedule-or-submit-when-eligible");
  await expect(eligibleActions).toContainText("REQ-595:immediate-assessment-action-feedback");
  await expect(eligibleActions).toContainText("REQ-595:target-validation");
  const eligible = center.getByRole("region", { name: /REQ-463 eligible/i });
  await expect(eligible).toContainText("Eligible assessments have passed target validation");
  await expect(eligible.getByLabel(/Linux Foundations eligible validation/i)).toContainText("Eligible");
  await expect(eligible).toContainText("Schedule objective assessment");
  await expect(eligible).toContainText("REQ-463:eligible");
  await expect(eligible).toContainText("REQ-463:target-validation");
  const readyForAssessment = center.getByRole("region", { name: /REQ-466 ready for assessment/i });
  await expect(readyForAssessment).toContainText("Ready for Assessment courses have passed target validation");
  await expect(readyForAssessment.getByLabel(/Cloud Architecture ready for assessment validation/i)).toContainText("Ready for Assessment");
  await expect(readyForAssessment).toContainText("Submitted");
  await expect(readyForAssessment).toContainText("Continue performance assessment submission workflow");
  await expect(readyForAssessment).toContainText("REQ-466:ready-for-assessment");
  await expect(readyForAssessment).toContainText("REQ-466:target-validation");
  const scheduling = center.getByRole("region", { name: /REQ-089 objective assessment scheduling/i });
  await expect(scheduling).toContainText("SecureExam Assessment Vendor");
  await expect(scheduling).toContainText("Night Owl Proctoring");
  await expect(scheduling).toContainText("Tomorrow, 7:00 PM-9:00 PM ET");
  await expect(scheduling).toContainText("Eligibility token sent to proctoring workflow");
  await expect(scheduling).toContainText("System eligibility check: Eligible to schedule");
  const schedulingEligibilityChecks = center.getByRole("region", { name: /REQ-098 objective assessment scheduling eligibility checks/i });
  await expect(schedulingEligibilityChecks).toContainText("Scheduling eligibility checks");
  await expect(schedulingEligibilityChecks).toContainText("assessment type: Objective; assessment status: Eligible; eligibility status: Eligible");
  await expect(schedulingEligibilityChecks).toContainText("assessment type: Objective; assessment status: Scheduled; eligibility status: Conditionally eligible");
  await expect(schedulingEligibilityChecks).toContainText("Eligible to schedule");
  await expect(schedulingEligibilityChecks).toContainText("Not eligible to schedule");
  await expect(schedulingEligibilityChecks).toContainText("Objective assessment scheduling is blocked because Complete architecture concepts checkpoint");
  await expect(schedulingEligibilityChecks).toContainText("REQ-098:objective-assessment-scheduling-eligibility-check");
  const linuxSchedulingCard = scheduling.getByLabel("Linux Foundations");
  await linuxSchedulingCard.getByRole("button", { name: /schedule through secureexam assessment vendor/i }).click();
  await expect(linuxSchedulingCard.getByRole("button", { name: /appointment scheduled/i })).toBeDisabled();
  const confirmationNotification = center.getByRole("region", { name: /REQ-101 student confirmation notification/i });
  await expect(confirmationNotification).toContainText("Confirmation notifications");
  await expect(confirmationNotification).toContainText("The system sends the student a confirmation notification");
  await expect(confirmationNotification).toContainText("Linux Foundations assessment appointment confirmed");
  await expect(confirmationNotification).toContainText("notification.sent");
  await expect(confirmationNotification).toContainText("REQ-101:student-confirmation-notification");
  const objectiveWorkflow = center.getByRole("region", { name: /REQ-097 objective assessment workflow/i });
  await expect(objectiveWorkflow).toContainText("Objective assessment workflow");
  await expect(objectiveWorkflow).toContainText("Validate objective assessment readiness");
  await expect(objectiveWorkflow).toContainText("Eligibility status: Eligible; missing prerequisites: none");
  await expect(objectiveWorkflow).toContainText("Schedule vendor and proctoring appointment");
  await expect(objectiveWorkflow).toContainText("Appointment and proctoring records are created together");
  await expect(objectiveWorkflow).toContainText("Launch secure objective assessment");
  await expect(objectiveWorkflow).toContainText("assessment.result_received updates attempt state");
  await expect(objectiveWorkflow).toContainText("REQ-097:readiness-validation");
  await expect(objectiveWorkflow).toContainText("REQ-097:vendor-proctoring-appointment");
  await expect(objectiveWorkflow).toContainText("REQ-097:secure-launch");
  await expect(objectiveWorkflow).toContainText("REQ-097:result-recording");
  await objectiveWorkflow.getByRole("button", { name: /launch secure assessment/i }).click();
  await expect(objectiveWorkflow.getByRole("button", { name: /launch recorded/i })).toBeDisabled();
  const performanceWorkflow = center.getByRole("region", { name: /REQ-108 performance assessment workflow/i });
  await expect(performanceWorkflow).toContainText("Performance assessment workflow");
  await expect(performanceWorkflow).toContainText("artifact readiness through submission, evaluator routing, rubric review, result posting, and competency updates");
  await expect(performanceWorkflow).toContainText("Confirm performance task readiness");
  await expect(performanceWorkflow).toContainText("required artifacts: architecture-diagram.pdf, tradeoff-analysis.docx");
  await expect(performanceWorkflow).toContainText("Package and submit artifacts");
  await expect(performanceWorkflow).toContainText("assessment.submitted records submittedAt, artifacts, competency records, and audit trail entries");
  await expect(performanceWorkflow).toContainText("Route submission to evaluator");
  await expect(performanceWorkflow).toContainText("Submission SUB-1042 is assigned to evaluator Elena Martinez");
  await expect(performanceWorkflow).toContainText("Complete rubric-based evaluation");
  await expect(performanceWorkflow).toContainText("Rubric criteria map evaluator scores and feedback to competency record states");
  await expect(performanceWorkflow).toContainText("Post result and competency updates");
  await expect(performanceWorkflow).toContainText("assessment.result_received and assessment.coaching_report_available update course state");
  await expect(performanceWorkflow).toContainText("REQ-108:artifact-readiness");
  await expect(performanceWorkflow).toContainText("REQ-108:artifact-submission");
  await expect(performanceWorkflow).toContainText("REQ-108:evaluator-routing");
  await expect(performanceWorkflow).toContainText("REQ-108:rubric-review");
  await expect(performanceWorkflow).toContainText("REQ-108:result-posting");
  const fullPerformanceWorkflow = performanceWorkflow.getByRole("region", { name: /REQ-529 full performance assessment workflow/i });
  await expect(fullPerformanceWorkflow).toBeVisible();
  await expect(fullPerformanceWorkflow).toContainText("Full performance assessment workflow");
  await expect(fullPerformanceWorkflow).toContainText("REQ-529 target validation passed");
  await expect(fullPerformanceWorkflow).toContainText("Architecture design task - SUB-1042 - Student Assessment Center");
  await expect(fullPerformanceWorkflow).toContainText("6/6 stages complete");
  await expect(fullPerformanceWorkflow).toContainText("assessment.submitted, assessment.evaluator_assigned, assessment.rubric_reviewed, assessment.result_received, competency.state_changed");
  await expect(fullPerformanceWorkflow).toContainText("Student submission to assessment operations");
  await expect(fullPerformanceWorkflow).toContainText("Assessment operations to evaluator");
  await expect(fullPerformanceWorkflow).toContainText("Evaluator result to student record");
  await expect(fullPerformanceWorkflow).toContainText("REQ-529:full-performance-assessment-workflow");
  await expect(fullPerformanceWorkflow).toContainText("REQ-529:target-validation");
  await expect(fullPerformanceWorkflow).toContainText("REQ-529:trace-evidence");
  await expect(performanceWorkflow.getByRole("region", { name: /REQ-458 file uploader/i })).toBeVisible();
  await expect(performanceWorkflow).toContainText("REQ-458:file-uploader");
  await expect(performanceWorkflow).toContainText("REQ-458:target-validation");
  const performanceUploadPrototype = center.getByRole("region", { name: /REQ-496 performance assessment upload prototype/i });
  await expect(performanceUploadPrototype).toBeVisible();
  await expect(performanceUploadPrototype).toContainText("Performance assessment upload prototype");
  await expect(performanceUploadPrototype).toContainText("select a complete artifact package, validate files, and route accepted performance submissions");
  await expect(performanceUploadPrototype).toContainText("Multi-file selection with selected artifact review");
  await expect(performanceUploadPrototype).toContainText("Supported file types, 25 MB per-file limit, submission ID, and at least 2 artifacts");
  await expect(performanceUploadPrototype).toContainText("Accepted packages update submission artifacts, audit events, and evaluator queue state");
  await expect(performanceUploadPrototype).toContainText("REQ-496:performance-assessment-upload-prototype");
  await expect(performanceUploadPrototype).toContainText("REQ-496:target-validation");
  await expect(performanceUploadPrototype).toContainText("REQ-496:trace-evidence");
  const performanceUpload = center.getByRole("region", { name: /REQ-615 performance assessment upload/i });
  await expect(performanceUpload).toBeVisible();
  await expect(performanceUpload).toContainText("Performance assessment upload");
  await expect(performanceUpload).toContainText("validated multi-file performance assessment package");
  await expect(performanceUpload).toContainText("supported file types, the 25 MB per-file limit, submission ID, and package completeness");
  await expect(performanceUpload).toContainText("routes accepted artifacts to evaluator review");
  await expect(performanceUpload).toContainText("REQ-615:performance-assessment-upload");
  await expect(performanceUpload).toContainText("REQ-615:target-validation");
  await expect(performanceUpload).toContainText("REQ-615:trace-evidence");
  await performanceWorkflow.getByLabel(/assessment artifacts/i).setInputFiles([
    {
      buffer: Buffer.from("diagram"),
      mimeType: "application/zip",
      name: "implementation-evidence.zip"
    },
    {
      buffer: Buffer.from("runbook"),
      mimeType: "application/pdf",
      name: "operations-runbook.pdf"
    }
  ]);
  await performanceWorkflow.getByRole("button", { name: /submit performance artifacts/i }).click();
  await expect(performanceWorkflow.getByRole("button", { name: /artifact package submitted/i })).toBeDisabled();
  await expect(performanceWorkflow.getByRole("region", { name: /REQ-605 performance assessment submission/i })).toContainText("Performance assessment submission");
  await expect(performanceWorkflow).toContainText("stays within the 1500 ms target budget with 820 ms observed p95");
  await expect(performanceWorkflow).toContainText("artifact validation completes before mutation dispatch");
  await expect(performanceWorkflow).toContainText("REQ-605:performance-assessment-submission");
  await expect(performanceWorkflow).toContainText("implementation-evidence.zip");
  await expect(performanceWorkflow).toContainText("operations-runbook.pdf");
  await expect(performanceWorkflow).toContainText("competency.state_changed");
  await expect(center).toContainText("REQ-615 target validation uses the shared artifact upload policy");
  const policyRequests = center.getByRole("region", { name: /REQ-093 retake and appeal policy requests/i });
  await expect(policyRequests).toContainText("Retake and appeal requests");
  await expect(policyRequests).toContainText("Retake policy permits a new objective assessment attempt");
  await expect(policyRequests).toContainText("Appeal policy permits review");
  await policyRequests.getByRole("button", { name: /^start retake flow$/i }).click();
  await expect(policyRequests).toContainText("Start flow target validation passed");
  await expect(policyRequests).toContainText("Retake flow started from policy-permitted action");
  await expect(policyRequests).toContainText("assessment.policy_flow_started; downstream action: assessment.retake_requested; audit event: assessment.policy_flow_started");
  await expect(policyRequests.getByRole("button", { name: /retake flow started/i })).toBeDisabled();
  await policyRequests.getByRole("button", { name: /^start appeal flow$/i }).click();
  await expect(policyRequests).toContainText("Appeal flow started from policy-permitted action");
  await expect(policyRequests).toContainText("assessment.policy_flow_started; downstream action: assessment.appeal_requested; audit event: assessment.policy_flow_started");
  await expect(policyRequests.getByRole("button", { name: /appeal flow started/i })).toBeDisabled();
  await expect(policyRequests.getByRole("button", { name: /appeal unavailable/i })).toBeDisabled();
  await expect(policyRequests).toContainText("Policy window closed");
  const retakeRequest = center.getByRole("region", { name: /REQ-530 retake request workflow/i });
  await expect(retakeRequest).toContainText("Retake Available");
  await expect(retakeRequest).toContainText("Retake Available after target validation passed");
  await expect(center).toContainText("REQ-530:retake-request-workflow");
  await expect(center).toContainText("REQ-530:target-validation");
  await expect(center).toContainText("REQ-488:retake-available");
  await expect(center).toContainText("Cloud Architecture");
  await expect(center).toContainText("architecture-diagram.pdf, tradeoff-analysis.docx");
  await expect(center).toContainText("REQ-495:assessment-readiness-queue");
  await expect(center).toContainText("REQ-495:submission-feedback-tracking");
  await expect(center).toContainText("REQ-495:assessment-issue-resolution");
  await expect(center).toContainText("REQ-495:target-validation");
  await expect(center).toContainText("REQ-277:available-feedback-visibility");
  await expect(center).toContainText("REQ-277:available-result-visibility");
  await expect(center).toContainText("REQ-087:assessment-type-catalog");
  await expect(center).toContainText("REQ-091:assessment-result-states");
  await expect(center).toContainText("REQ-088:eligibility-status");
  await expect(center).toContainText("REQ-088:missing-prerequisites");
  await expect(center).toContainText("REQ-266:eligibility-status");
  await expect(center).toContainText("REQ-258:assessment-readiness");
  await expect(center).toContainText("REQ-275:before-assessment-understanding");
  await expect(center).toContainText("REQ-276:eligible-assessment-action");
  await expect(center).toContainText("REQ-276:schedule-or-submit-when-eligible");
  await expect(center).toContainText("REQ-463:eligible");
  await expect(center).toContainText("REQ-463:target-validation");
  await expect(center).toContainText("REQ-466:ready-for-assessment");
  await expect(center).toContainText("REQ-466:target-validation");
  await expect(center).toContainText("REQ-089:objective-assessment-scheduling");
  await expect(center).toContainText("REQ-089:vendor-proctoring-handoff");
  await expect(center).toContainText("REQ-101:student-confirmation-notification");
  await expect(center).toContainText("REQ-098:objective-assessment-scheduling-eligibility-check");
  await expect(center).toContainText("REQ-097:objective-assessment-workflow");
  await expect(center).toContainText("REQ-097:objective-assessment-audit-linkage");
  await expect(center).toContainText("REQ-108:performance-assessment-workflow");
  await expect(center).toContainText("REQ-108:performance-assessment-audit-linkage");
  await expect(center).toContainText("REQ-458:file-uploader");
  await expect(center).toContainText("REQ-458:target-validation");
  await expect(center).toContainText("REQ-458:trace-evidence");
  await expect(center).toContainText("REQ-268:submission-upload");
  await expect(center).toContainText("REQ-521:student-performance-artifact-submission");
  await expect(center).toContainText("REQ-109:multi-artifact-upload");
  await expect(center).toContainText("REQ-093:policy-permitted-retake");
  await expect(center).toContainText("REQ-093:policy-permitted-appeal");
  await expect(center).toContainText("REQ-278:policy-retake-flow-start");
  await expect(center).toContainText("REQ-278:policy-appeal-flow-start");
  const appealRequest = center.getByRole("region", { name: /REQ-273 appeal request/i });
  await expect(appealRequest).toContainText("Appeal request");
  await expect(appealRequest).toContainText("active policy window");
  await expect(appealRequest).toContainText("SUB-1042");
  await expect(appealRequest).toContainText("Appeal window open");
  await expect(appealRequest).toContainText("Target validation passed");
  await expect(appealRequest).toContainText("Appeal request submitted for independent review routing");
  await expect(appealRequest.getByRole("button", { name: /appeal requested/i })).toBeDisabled();
  await appealRequest.getByRole("button", { name: /^request appeal$/i }).first().click();
  await expect(appealRequest).toContainText("Target validation blocked");
  await expect(appealRequest).toContainText("Appeal window closed on 2026-06-30");
  await expect(appealRequest).toContainText("Missing appeal evidence: Appeal rationale, Disputed rubric criterion");
  await expect(center).toContainText("REQ-531:appeal-request-workflow");
  await expect(center).toContainText("REQ-531:target-validation");
  const fullAppealWorkflow = center.getByRole("region", { name: /REQ-516 full appeal workflow/i });
  await expect(fullAppealWorkflow).toContainText("Full appeal workflow");
  await expect(fullAppealWorkflow).toContainText("Appeals move from request validation through independent review, decision recording, notifications, and closure evidence");
  await expect(fullAppealWorkflow).toContainText("Target validation passed");
  await expect(fullAppealWorkflow).toContainText("APR-3107");
  await expect(fullAppealWorkflow).toContainText("Validate appeal request");
  await expect(fullAppealWorkflow).toContainText("Route independent review");
  await expect(fullAppealWorkflow).toContainText("Complete independent review");
  await expect(fullAppealWorkflow).toContainText("Record decision and notify");
  await expect(fullAppealWorkflow).toContainText("assessment.appeal_decision_recorded");
  await expect(fullAppealWorkflow).toContainText("Decision record");
  await expect(fullAppealWorkflow).toContainText("rubric_revision_required");
  await expect(fullAppealWorkflow).toContainText("Notifications and closure");
  await expect(fullAppealWorkflow).toContainText("Student-visible outcome notification queued");
  await expect(fullAppealWorkflow).toContainText("REQ-516:full-appeal-workflow");
  await expect(center).toContainText("REQ-516:appeal-lifecycle-controls");
  await expect(center).toContainText("REQ-516:target-validation");
  const appealReview = center.getByRole("region", { name: /REQ-118 independent appeal review workflow/i });
  await expect(appealReview).toContainText("Independent appeal review");
  await expect(appealReview).toContainText("reviewer who is separate from the original evaluator");
  await expect(appealReview).toContainText("APR-3107");
  await expect(appealReview).toContainText("Original evaluator");
  await expect(appealReview).toContainText("Priya Shah");
  await expect(appealReview).toContainText("Independent reviewer");
  await expect(appealReview).toContainText("Owen Brooks");
  await expect(appealReview).toContainText("independent from original evaluator");
  await expect(appealReview).toContainText("Reviewer cannot be the original evaluator");
  await expect(appealReview).toContainText("Capture appeal request");
  await expect(appealReview).toContainText("Assign independent reviewer");
  await expect(appealReview).toContainText("Independent rubric review");
  await expect(appealReview).toContainText("Record appeal decision");
  await expect(appealReview).toContainText("Uphold original result");
  await expect(appealReview).toContainText("Revise result");
  await expect(appealReview).toContainText("Escalate to academic operations");
  await expect(appealReview).toContainText("assessment.appeal_requested");
  await expect(appealReview).toContainText("REQ-118:appeal-independent-review");
  await expect(center).toContainText("REQ-118:appeal-workflow");
  await expect(center).toContainText("REQ-118:independent-reviewer");
  await expect(center).toContainText("REQ-118:appeal-decision-controls");
  const accessValidations = center.getByRole("region", { name: /REQ-099 assessment access validations/i });
  await expect(accessValidations).toContainText("Assessment access validations");
  await expect(accessValidations).toContainText("prerequisites, attempt limits, wait periods, instructor approvals, and active enrollment");
  await expect(accessValidations).toContainText("All assessment access gates passed");
  await expect(accessValidations).toContainText("Attempt 3 exceeds limit 2");
  await expect(accessValidations).toContainText("Wait period active until 2026-07-09");
  await expect(accessValidations).toContainText("Instructor approval is pending");
  await expect(accessValidations).toContainText("Student does not have active enrollment");
  await expect(accessValidations).toContainText("REQ-099:assessment-access-validation");
  await expect(center).toContainText("REQ-099:prerequisite-validation");
  await expect(center).toContainText("REQ-099:attempt-limit-validation");
  await expect(center).toContainText("REQ-099:wait-period-validation");
  await expect(center).toContainText("REQ-099:instructor-approval-validation");
  await expect(center).toContainText("REQ-099:active-enrollment-validation");

  await center.getByRole("tab", { name: /issues/i }).click();
  await expect(center).toContainText("Conditionally eligible");
  await expect(center).toContainText("Complete architecture concepts checkpoint");
  await expect(center).toContainText("Not eligible");
  await expect(center).toContainText("Linux Foundations prerequisite evidence");
  await expect(center).toContainText("Mentor blocker clearance");

  await center.getByRole("tab", { name: /ready/i }).click();
  const readyArtifactInput = center.locator("input[type='file'][id$='-ready-artifact-upload']");
  await readyArtifactInput.setInputFiles({
    buffer: Buffer.from("bad"),
    mimeType: "application/x-msdownload",
    name: "malware.exe"
  });
  await expect(center.getByRole("alert")).toContainText("supported file type");
  await expect(center.getByRole("alert")).toContainText("Submission package is incomplete");
  await expect(center.getByRole("button", { name: /submit artifacts/i })).toBeDisabled();

  await readyArtifactInput.setInputFiles([
    {
      buffer: Buffer.from("diagram"),
      mimeType: "application/zip",
      name: "implementation-evidence.zip"
    },
    {
      buffer: Buffer.from("notes"),
      mimeType: "application/pdf",
      name: "deployment-notes.pdf"
    }
  ]);
  await center.getByRole("button", { name: /submit artifacts/i }).click();
  await expect(center.getByRole("button", { name: /artifacts submitted/i })).toBeDisabled();
  await expect(center).toContainText("implementation-evidence.zip");
  await expect(center).toContainText("deployment-notes.pdf");
  await expect(center).toContainText("competency.state_changed");
  await expect(center.getByRole("region", { name: /REQ-458 file uploader/i }).first()).toBeVisible();
  await expect(center).toContainText("REQ-458:file-uploader");
  await expect(center).toContainText("REQ-458:target-validation");
  await expect(center).toContainText("REQ-595:immediate-assessment-action-feedback");
  await expect(center).toContainText("REQ-268:submission-upload");
  await expect(center).toContainText("REQ-090:performance-artifact-submission");
  await expect(center).toContainText("REQ-521:student-performance-artifact-submission");
  await expect(center).toContainText("REQ-109:multi-artifact-upload");
  await expect(center).toContainText("REQ-111:artifact-submission-validation");
  await expect(center).toContainText("REQ-112:evaluator-queue-assignment");
  await expect(center).toContainText("REQ-496:performance-assessment-upload-prototype");
  await expect(center).toContainText("REQ-496:target-validation");
  await expect(center).toContainText("REQ-496:trace-evidence");
  await expect(center).toContainText("Performance evaluator queue");
  await expect(center).toContainText("assessment.evaluator_queue_assigned");
  await expect(center).toContainText("REQ-090:submission-audit-trail");
});

test("assessment submission and evaluator rubric finalization update audit trail", async ({ page }) => {
  await openStudentAssessments(page);
  await page.locator("input[type='file'][id$='-ready-artifact-upload']").setInputFiles([
    {
      buffer: Buffer.from("diagram"),
      mimeType: "application/zip",
      name: "implementation-evidence.zip"
    },
    {
      buffer: Buffer.from("notes"),
      mimeType: "application/pdf",
      name: "deployment-notes.pdf"
    }
  ]);
  await page.getByRole("button", { name: /submit artifacts/i }).first().click();
  await expect(page.getByText(/selected: implementation-evidence.zip/i)).toBeVisible();
  await expect(page.getByText(/deployment-notes.pdf/i).first()).toBeVisible();
  await expect(page.getByText(/competency.state_changed/i).first()).toBeVisible();
  await expect(page.getByText(/assessment.evaluator_queue_assigned/i).first()).toBeVisible();
  await expect(page.getByText("REQ-268:submission-upload").first()).toBeVisible();
  await expect(page.getByText("REQ-090:performance-artifact-submission").first()).toBeVisible();
  await expect(page.getByText("REQ-521:student-performance-artifact-submission").first()).toBeVisible();
  await expect(page.getByText("REQ-109:multi-artifact-upload").first()).toBeVisible();
  await expect(page.getByText("REQ-112:evaluator-queue-assignment").first()).toBeVisible();

  await switchAuthenticatedRole(page, "evaluator");
  const workbench = page.getByRole("region", { exact: true, name: "REQ-148 evaluator workbench" });
  await expect(workbench).toBeVisible();
  await expect(workbench.getByRole("heading", { name: /evaluator workbench/i })).toBeVisible();
  await expect(workbench).toContainText("Evaluation triage");
  await expect(workbench).toContainText("Rubric completion");
  const assignedQueue = page.getByRole("region", { exact: true, name: "REQ-149 assigned submission queue" });
  await expect(assignedQueue).toBeVisible();
  await expect(assignedQueue.getByRole("heading", { name: /assigned submission queue/i })).toBeVisible();
  await expect(assignedQueue).toContainText("SUB-1042");
  await expect(assignedQueue).toContainText("Performance evaluator queue");
  await expect(assignedQueue.getByRole("button", { name: /open review/i }).first()).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-148:evaluator-workbench-screen");
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-148:evaluation-triage");
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-148:rubric-decision-controls");
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-149:assigned-submission-queue");
  await page.getByRole("link", { name: /^Rubrics$/i }).click();
  await expect(page.getByRole("heading", { name: /performance assessment rubric review/i })).toBeVisible();
  const rubricEvaluator = page.getByRole("region", { name: /REQ-459 rubric evaluator/i });
  await expect(rubricEvaluator).toBeVisible();
  await expect(rubricEvaluator).toContainText("Rubric evaluator");
  await expect(rubricEvaluator).toContainText("Target validation Blocked");
  await expect(rubricEvaluator).toContainText("REQ-459:rubric-evaluator");
  await expect(rubricEvaluator).toContainText("REQ-459:target-validation");
  await expect(rubricEvaluator).toContainText("REQ-459:trace-evidence");
  await expect(page.getByText("Secure artifact access")).toBeVisible();
  const artifactLink = page.getByRole("link", { name: /open implementation-evidence\.zip securely/i });
  await expect(artifactLink).toHaveAttribute("href", "/api/artifacts/SUB-1042/implementation-evidence.zip?access=signed");
  await expect(artifactLink).toHaveAttribute("target", "_blank");
  await expect(artifactLink).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByText(/assessment\.artifact_opened/i)).toBeVisible();
  await expect(page.getByText("REQ-150:secure-artifact-open").first()).toBeVisible();
  await expect(page.getByText("Rubric decision", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /evaluator decision evidence/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-113 structured rubric scoring trace evidence/i })).toBeVisible();
  await expect(page.getByRole("region", { exact: true, name: "REQ-151 rubric dimension scoring" })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-151 rubric dimension scoring trace evidence/i })).toBeVisible();
  await expect(page.getByText("REQ-113:structured-rubric-score")).toBeVisible();
  await expect(page.getByText("REQ-151:rubric-dimension-scoring")).toBeVisible();
  await expect(page.getByText("REQ-151:dimension-score-persistence")).toBeVisible();
  const reviewTracking = page.getByRole("region", { name: /REQ-156 evaluator review tracking/i });
  await expect(reviewTracking).toBeVisible();
  await expect(reviewTracking).toContainText("Queued");
  await expect(reviewTracking).toContainText("Pending");
  await expect(reviewTracking).toContainText("2026-07-02 11:04 AM ET");
  await expect(reviewTracking).toContainText("Not started");
  await expect(reviewTracking).toContainText("REQ-156:evaluator-timing-status-outcome");
  await expect(page.getByText(/Current structured score: 8\/12 across 3 rubric criteria/i)).toBeVisible();
  const scoringControls = page.getByRole("region", { exact: true, name: "REQ-151 rubric dimension scoring" });
  await scoringControls.getByLabel("Rubric dimension score").nth(2).fill("4");
  await expect(page.getByRole("region", { name: /REQ-113 structured rubric scoring trace evidence/i })).toContainText("Current structured score: 10/12");
  const evaluatorScoring = page.getByRole("region", { name: /REQ-522 evaluator submission scoring/i });
  await expect(evaluatorScoring).toBeVisible();
  await expect(evaluatorScoring).toContainText("Target validation Passed");
  await expect(evaluatorScoring).toContainText("Update rubric dimension score");
  await expect(evaluatorScoring).toContainText("assessment.rubric_scored");
  await expect(evaluatorScoring).toContainText("REQ-522:evaluator-score-submission");
  await expect(evaluatorScoring).toContainText("REQ-522:target-validation");
  await expect(evaluatorScoring).toContainText("REQ-522:trace-evidence");
  const requiredReview = page.getByRole("region", { name: /REQ-155 required double or quality review/i });
  await expect(requiredReview).toBeVisible();
  await expect(requiredReview).toContainText("Quality review");
  await expect(requiredReview).toContainText("Nadia Patel");
  await expect(requiredReview).toContainText("assessment.quality_review_required");
  await expect(page.getByRole("button", { name: /complete required review first/i })).toBeDisabled();
  const evaluatorFeedback = page.getByRole("region", { exact: true, name: "REQ-152 evaluator feedback" });
  await expect(evaluatorFeedback).toBeVisible();
  await expect(evaluatorFeedback.getByRole("heading", { name: /evaluator feedback/i })).toBeVisible();
  await expect(evaluatorFeedback.getByLabel(/strengths/i)).toHaveValue(/resilient architecture pattern/i);
  await expect(evaluatorFeedback.getByLabel(/improvement areas/i)).toHaveValue(/clarify data-tier failure modes/i);
  await expect(evaluatorFeedback.getByLabel(/competency impact/i)).toHaveValue(/cloud\.tradeoffs remains under review/i);
  await expect(evaluatorFeedback.getByLabel(/next steps/i)).toHaveValue(/resubmit the artifact package/i);
  await expect(evaluatorFeedback.getByLabel(/narrative feedback/i)).toHaveValue(/remaining gap is the data-tier failure-mode explanation/i);
  await evaluatorFeedback.getByLabel(/improvement areas/i).fill("Add measurable recovery evidence for the data tier.");
  await evaluatorFeedback.getByLabel(/narrative feedback/i).fill("The submission is close; strengthen the recovery narrative before final review.");
  await expect(evaluatorFeedback.getByLabel(/improvement areas/i)).toHaveValue("Add measurable recovery evidence for the data tier.");
  await expect(evaluatorFeedback.getByLabel(/narrative feedback/i)).toHaveValue("The submission is close; strengthen the recovery narrative before final review.");
  await expect(page.getByText("assessment.feedback_updated", { exact: true })).toBeVisible();
  await page.getByLabel(/rubric dimension score/i).nth(2).fill("4");
  await expect(page.getByText(/Current structured score: 10\/12 across 3 rubric criteria/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /evaluator decision evidence/i }).getByText("assessment.rubric_scored", { exact: true })).toBeVisible();
  await expect(page.getByLabel(/rubric feedback/i).first()).toHaveValue(/multi-zone redundancy/i);
  await requiredReview.getByRole("button", { name: /complete quality review/i }).click();
  await expect(requiredReview).toContainText("Completed");
  await expect(requiredReview).toContainText("assessment.quality_review_completed");
  await page.getByRole("button", { name: /finalize result/i }).click();
  await expect(reviewTracking).toContainText("Finalized");
  await expect(reviewTracking).toContainText("Passed");
  await expect(reviewTracking).toContainText("2026-07-02 11:36 AM ET");
  await expect(reviewTracking).toContainText("91 minutes");
  await expect(page.getByText("assessment.evaluator_review_tracked", { exact: true })).toBeVisible();
  await switchAuthenticatedRole(page, "student");
  await page.getByRole("link", { name: /^Courses$/i }).click();
  await page.getByRole("article", { name: /cloud architecture active course card/i }).getByRole("button", { name: /open course/i }).click();
  const returnedResult = page.getByRole("region", { name: /REQ-115 returned evaluation result/i });
  await expect(returnedResult).toBeVisible();
  await expect(returnedResult).toContainText("Your Cloud Architecture evaluation result is available.");
  await expect(returnedResult).toContainText("Student portal");
  await expect(returnedResult).toContainText("All mapped competencies are demonstrated");
  await expect(returnedResult).toContainText("REQ-115:evaluation-result-returned");
  await expect(returnedResult).toContainText("REQ-277:available-result-visibility");
  await switchAuthenticatedRole(page, "admin");
  await page.getByRole("link", { name: /platform health/i }).click();
  await expect(page.getByText("assessment.result_received", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("assessment.coaching_report_available", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Completed").first()).toBeVisible();
});

test("student can revise and resubmit when evaluator allows revision", async ({ page }) => {
  await page.goto("/");
  await switchAuthenticatedRole(page, "evaluator");
  await page.getByRole("link", { name: /^Rubrics$/i }).click();
  await page.getByRole("button", { name: /request revision/i }).click();

  await switchAuthenticatedRole(page, "student");
  await page.getByRole("link", { name: /^Assessments$/i }).click();
  const revisionPermission = page.getByRole("region", { name: /REQ-116 revision resubmission permission/i }).first();
  await expect(revisionPermission).toBeVisible();
  await expect(revisionPermission).toContainText("Allowed");
  await expect(revisionPermission).toContainText("REQ-116:revision-resubmission-allowed");

  const revisionCard = page.locator("article", { hasText: "Revision resubmission" }).first();
  await revisionCard.locator("input[type='file']").setInputFiles([
    {
      buffer: Buffer.from("diagram"),
      mimeType: "application/pdf",
      name: "revised-architecture-diagram.pdf"
    },
    {
      buffer: Buffer.from("analysis"),
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      name: "revised-tradeoff-analysis.docx"
    }
  ]);
  await revisionCard.getByRole("button", { name: /resubmit revision/i }).click();

  await expect(page.getByText(/revised-architecture-diagram.pdf/i).first()).toBeVisible();
  await expect(page.getByText(/revised-tradeoff-analysis.docx/i).first()).toBeVisible();
  await expect(revisionCard).toContainText("Submission versions");
  await expect(revisionCard).toContainText("v1: architecture-diagram.pdf, tradeoff-analysis.docx");
  await expect(revisionCard).toContainText("v2: revised-architecture-diagram.pdf, revised-tradeoff-analysis.docx");
  await expect(page.getByText("REQ-117:submission-version-history").first()).toBeVisible();
});

test("mentor roster and outreach routes stay focused", async ({ page }) => {
  await page.goto("/");
  await switchAuthenticatedRole(page, "mentor");
  await expect(page.getByRole("heading", { name: /mentor view: avery johnson/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /mentor roster/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /risk priority/i })).toBeVisible();
  await expect(page.getByRole("group", { name: /sam rivera roster row - urgent outreach/i })).toContainText("Retake approval and objective assessment window closes in 2 days");
  await expect(page.getByRole("heading", { name: /degree progress guidance/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /term planning/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /assessment attempts/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /support cases/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /^degree plan$/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-053 mentor acceleration request review/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-250 authorized mentor term plan modification/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-532 mentor term planning and acceleration approvals/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-131 360-degree student view/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-125 mentor authorized coaching reports/i })).toBeHidden();
  await page.getByRole("link", { name: /^Requests$/i }).click();
  await expect(page.getByRole("region", { name: /REQ-532 mentor term planning and acceleration approvals/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /acceleration review/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-053 mentor acceleration request review/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-250 authorized mentor term plan modification/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /mentor roster/i })).toBeHidden();
  await page.getByRole("link", { name: /^Student 360$/i }).click();
  await expect(page.getByRole("region", { name: /REQ-131 360-degree student view/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /360-degree student view/i })).toBeVisible();
  const mentorStudentContext = page.getByRole("region", { name: /REQ-132 mentor student context/i });
  await expect(mentorStudentContext).toBeVisible();
  await expect(mentorStudentContext.getByRole("region", { name: /REQ-132 degree plan/i })).toContainText("Network and Security Foundations");
  await expect(mentorStudentContext.getByRole("region", { name: /REQ-132 current term/i })).toContainText("Linux Foundations");
  await expect(mentorStudentContext.getByRole("region", { name: /REQ-132 active courses/i })).toContainText("Cloud Architecture");
  await expect(mentorStudentContext.getByRole("region", { name: /REQ-132 assessment attempts/i })).toContainText("Ready for Evaluation");
  await expect(mentorStudentContext.getByRole("region", { name: /REQ-132 support cases/i })).toContainText("Open");
  await expect(mentorStudentContext.getByRole("region", { name: /REQ-132 recent learning activity/i })).toContainText("Command-line practice set opened");
  await expect(mentorStudentContext).toContainText("REQ-132:mentor-student-context");
  await expect(mentorStudentContext).toContainText("REQ-132:target-validation");
  await expect(page.getByRole("region", { name: /REQ-125 mentor authorized coaching reports/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /mentor roster/i })).toBeHidden();
  await page.getByRole("link", { name: /^Outreach$/i }).click();
  await expect(page.getByRole("heading", { name: /outreach queue/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /mentor action audit log/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^follow-up tasks$/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^interaction notes$/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /mentor roster/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /degree progress guidance/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /term planning/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /assessment attempts/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /support cases/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /^degree plan$/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-053 mentor acceleration request review/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-250 authorized mentor term plan modification/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-131 360-degree student view/i })).toBeHidden();
  await expect(page.getByRole("region", { name: /REQ-125 mentor authorized coaching reports/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /access scope/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /recent audit events/i })).toBeHidden();
});

test("staff workbenches expose filters and admin-only platform controls", async ({ page }) => {
  await page.goto("/");
  await switchAuthenticatedRole(page, "instructor");
  const instructorWorkbench = page.getByRole("region", { name: /REQ-139 instructor workbench/i });
  await expect(instructorWorkbench).toBeVisible();
  await expect(instructorWorkbench.getByRole("heading", { name: /instructor workbench/i })).toBeVisible();
  await expect(instructorWorkbench).toContainText("Assigned domains");
  await expect(instructorWorkbench).toContainText("Learners in view");
  await expect(instructorWorkbench).toContainText("Retake reviews");
  await expect(instructorWorkbench).toContainText("Interventions");
  await expect(instructorWorkbench).toContainText("REQ-139:instructor-workbench-screen");
  await expect(instructorWorkbench).toContainText("REQ-139:section-readiness");
  await expect(instructorWorkbench).toContainText("REQ-139:learner-support-triage");
  await expect(instructorWorkbench).toContainText("REQ-139:instructional-evidence-context");
  await expect(page.getByRole("heading", { name: /course instructor support/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-031 role-specific human support tools/i })).toBeVisible();
  await expect(page.getByText(/instructional intervention planner/i)).toBeVisible();
  await expect(page.getByText(/filter learners/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /dr\. elena park/i })).toBeVisible();
  await expect(page.getByText(/cloud architecture, cloud deployment and operations/i)).toBeVisible();
  const instructorRoster = page.getByRole("region", { name: /REQ-499 instructor workbench basic roster/i });
  await expect(instructorRoster).toBeVisible();
  await expect(instructorRoster).toContainText("Instructor roster");
  await expect(instructorRoster).toContainText("Target validation passed");
  await expect(instructorRoster).toContainText("Avery Johnson");
  await expect(instructorRoster).toContainText("Cloud Architecture");
  await expect(instructorRoster).toContainText("Dr. Elena Park");
  await expect(instructorRoster).toContainText("Submitted");
  await expect(instructorRoster).toContainText("Active today");
  await expect(instructorRoster).toContainText("REQ-499:instructor-workbench-basic-roster");
  await expect(instructorRoster).toContainText("REQ-499:role-scoped-instructor-roster");
  await expect(instructorRoster).toContainText("REQ-499:target-validation");
  await expect(instructorRoster).toContainText("Showing 1-2 of 3 instructor rows");
  await expect(instructorRoster).toContainText("REQ-597:staff-roster-pagination");
  await expect(instructorRoster).toContainText("REQ-597:target-validation");
  await instructorRoster.getByRole("button", { name: /next instructor roster page/i }).click();
  await expect(instructorRoster).toContainText("Showing 3-3 of 3 instructor rows");
  await expect(instructorRoster).toContainText("Taylor Kim");
  const assignedStudents = page.getByRole("region", { name: /REQ-140 instructor assigned students/i });
  await expect(assignedStudents).toBeVisible();
  await expect(assignedStudents.getByText(/avery johnson/i)).toBeVisible();
  await expect(assignedStudents.getByText(/Course: Cloud Architecture/i)).toBeVisible();
  await expect(assignedStudents.getByText(/Domain: Linux Administration/i)).toBeVisible();
  await expect(assignedStudents.getByText(/Basis: Instructional domain coverage/i)).toBeVisible();
  await expect(assignedStudents.getByText("REQ-140:instructor-assigned-students").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /assessment faculty teams/i })).toBeVisible();
  await expect(page.getByText(/cloud assessment faculty/i)).toBeVisible();
  await page.getByRole("link", { name: /^Content Health$/i }).click();
  const competencyGapReports = page.getByRole("region", { name: /REQ-199 instructor competency gaps and assessment readiness/i });
  await expect(competencyGapReports).toBeVisible();
  await expect(competencyGapReports).toContainText("3 gaps in view");
  await expect(competencyGapReports).toContainText("Document tradeoffs");
  await expect(competencyGapReports).toContainText("Cloud Architecture coaching report");
  await expect(competencyGapReports).toContainText("SUB-1042 coaching report");
  await expect(competencyGapReports).toContainText("62% - Not ready");
  await expect(competencyGapReports).toContainText("Revision artifact missing tradeoff rationale");
  await expect(competencyGapReports).toContainText("Linux objective readiness coaching report");
  await expect(competencyGapReports).toContainText("71% - Needs practice");
  await expect(competencyGapReports).toContainText("Cloud security prerequisite coaching report");
  await expect(competencyGapReports).toContainText("48% - Blocked");
  await expect(competencyGapReports).toContainText("Review data-tier failure modes");
  await expect(competencyGapReports.getByText("REQ-142:instructor-competency-gap-report").first()).toBeVisible();
  await expect(competencyGapReports.getByText("REQ-142:instructor-coaching-report-view", { exact: true })).toBeVisible();
  await expect(competencyGapReports.getByText("REQ-142:instructor-gap-coaching-action").first()).toBeVisible();
  await expect(competencyGapReports.getByText("REQ-199:instructor-gap-readiness-dashboard", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /course-level metrics/i })).toBeVisible();
  await page.getByRole("link", { name: /^Roster$/i }).click();
  const retakeReadinessApprovals = page.getByRole("region", { name: /REQ-144 instructor retake readiness approval/i });
  await expect(retakeReadinessApprovals).toBeVisible();
  await expect(retakeReadinessApprovals).toContainText("Retake readiness approvals");
  await expect(retakeReadinessApprovals).toContainText("Sam Rivera");
  await expect(retakeReadinessApprovals).toContainText("Objective assessment retake");
  await expect(retakeReadinessApprovals).toContainText("Retake policy requires instructor approval");
  await expect(retakeReadinessApprovals).toContainText("Coaching report reviewed; Service configuration lab completed; Readiness quiz review complete");
  await expect(retakeReadinessApprovals.getByText("REQ-144:instructor-retake-readiness-approval", { exact: true }).first()).toBeVisible();
  await expect(retakeReadinessApprovals.getByText("REQ-144:policy-gated-retake-readiness", { exact: true })).toBeVisible();
  await retakeReadinessApprovals.getByRole("button", { name: /approve retake readiness/i }).click();
  await expect(retakeReadinessApprovals.getByRole("button", { name: /retake readiness approved/i })).toBeDisabled();
  const instructorRecommendations = page.getByRole("region", { name: /REQ-143 instructor study plan and resource recommendations/i });
  await expect(instructorRecommendations).toBeVisible();
  await expect(instructorRecommendations).toContainText("Recommend study plans and resources");
  await expect(instructorRecommendations).toContainText("REQ-533 target validation passed");
  await expect(instructorRecommendations).toContainText("Architecture tradeoff revision plan");
  await expect(instructorRecommendations).toContainText("Study-plan rationale");
  await expect(instructorRecommendations).toContainText("Review rubric criteria for tradeoff rationale");
  await expect(instructorRecommendations).toContainText("Learner has a concrete revision path tied to the Document tradeoffs competency");
  await expect(instructorRecommendations).toContainText("Service configuration lab");
  await expect(instructorRecommendations).toContainText("Least privilege scenario guide");
  await expect(instructorRecommendations).toContainText("REQ-533 passed");
  await expect(instructorRecommendations.getByRole("button", { name: /recommendation sent/i })).toBeDisabled();
  await expect(instructorRecommendations.getByText("REQ-143:instructor-study-plan-recommendation", { exact: true })).toBeVisible();
  await expect(instructorRecommendations.getByText("REQ-143:instructor-resource-recommendation", { exact: true })).toBeVisible();
  await expect(instructorRecommendations.getByText("REQ-143:recommendation-audit-trail", { exact: true })).toBeVisible();
  await expect(instructorRecommendations.getByText("REQ-533:instructor-study-plan-recommendations", { exact: true })).toBeVisible();
  await expect(instructorRecommendations.getByText("REQ-533:target-validation", { exact: true })).toBeVisible();
  await expect(instructorRecommendations.getByText("REQ-533:role-scoped-instructor-workflow", { exact: true })).toBeVisible();
  await instructorRecommendations.getByRole("button", { name: /send resource/i }).first().click();
  await expect(instructorRecommendations).toContainText("2 sent recommendations");
  const aiAssist = page.getByRole("region", { name: /REQ-545 AI mentor instructor assist human review/i });
  await expect(aiAssist).toBeVisible();
  await expect(aiAssist).toContainText("AI assist review queue");
  await expect(aiAssist).toContainText("2 pending human review");
  await expect(aiAssist).toContainText("Instructor assist");
  await expect(aiAssist).toContainText("Mentor assist");
  await expect(aiAssist).toContainText("Hold from student until approved");
  await expect(aiAssist).toContainText("ai_assist.instructor_review_required");
  await expect(aiAssist).toContainText("REQ-545:ai-mentor-instructor-assist");
  await expect(aiAssist).toContainText("REQ-545:human-review-gate");
  await expect(aiAssist).toContainText("REQ-545:target-validation");
  await aiAssist.getByRole("button", { name: /approve instructor assist/i }).click();
  await expect(aiAssist).toContainText("1 pending human review");
  await expect(aiAssist.getByRole("button", { name: /human review recorded/i })).toBeDisabled();
  const instructorSupportActions = page.getByRole("region", { name: /REQ-145 instructor student support actions/i });
  await expect(instructorSupportActions).toBeVisible();
  await expect(instructorSupportActions).toContainText("Message or schedule student support");
  await expect(instructorSupportActions).toContainText("Avery Johnson");
  await expect(instructorSupportActions).toContainText("Architecture tradeoff revision support");
  await expect(instructorSupportActions).toContainText("Today 4:00 PM ET");
  await expect(instructorSupportActions).toContainText("Video support session");
  await expect(instructorSupportActions.getByText("REQ-145:instructor-student-support-action", { exact: true }).first()).toBeVisible();
  await expect(instructorSupportActions.getByText("REQ-145:instructor-message-student", { exact: true })).toBeVisible();
  await expect(instructorSupportActions.getByText("REQ-145:instructor-schedule-support", { exact: true })).toBeVisible();
  await expect(instructorSupportActions.getByText("REQ-145:support-action-trace", { exact: true })).toBeVisible();
  await instructorSupportActions.getByRole("button", { name: /message student/i }).first().click();
  await expect(instructorSupportActions.getByRole("button", { name: /message sent/i })).toBeDisabled();
  await instructorSupportActions.getByRole("button", { name: /schedule support/i }).first().click();
  await expect(instructorSupportActions.getByRole("button", { name: /support scheduled/i })).toBeDisabled();
  const instructorSupportPlans = page.getByRole("region", { name: /REQ-257 instructor support/i });
  await expect(instructorSupportPlans).toBeVisible();
  await expect(instructorSupportPlans).toContainText("Instructor support plans");
  await expect(instructorSupportPlans).toContainText("3 active plans");
  await expect(instructorSupportPlans).toContainText("Revision artifact missing tradeoff rationale");
  await expect(instructorSupportPlans).toContainText("Secure message plus video support session");
  await expect(instructorSupportPlans).toContainText("Service configuration lab review");
  await expect(instructorSupportPlans.getByText("REQ-257:instructor-support", { exact: true }).first()).toBeVisible();
  await expect(instructorSupportPlans.getByText("REQ-257:support-coordination", { exact: true })).toBeVisible();
  const instructorReports = page.getByRole("region", { name: /REQ-125 instructor authorized coaching reports/i });
  await expect(instructorReports).toBeVisible();
  await expect(instructorReports).toContainText("Cloud Architecture coaching report");
  await expect(instructorReports).toContainText("Cloud architecture instructor review");
  await expect(instructorReports).toContainText("REQ-125:instructor-authorized-coaching-report");
  await expect(instructorReports).toContainText("REQ-125:role-scoped-coaching-report-api");
  const facultyEvidence = page.getByRole("region", { name: /REQ-066 faculty evidence detail review/i });
  await expect(facultyEvidence).toBeVisible();
  await expect(facultyEvidence.getByText("SUB-1042", { exact: true })).toBeVisible();
  await expect(facultyEvidence.getByText(/architecture-diagram\.pdf, tradeoff-analysis\.docx/i)).toBeVisible();
  await expect(facultyEvidence.getByText(/attempt 1:/i)).toBeVisible();
  await expect(facultyEvidence.getByText(/assessment-vendor-rubric/i)).toBeVisible();
  await expect(facultyEvidence.getByText(/3\/4 - cloud\.resilience/i)).toBeVisible();
  await expect(facultyEvidence.getByText(/Ready for Assessment to Assessment in Progress/i)).toBeVisible();
  await expect(facultyEvidence.getByText("REQ-066:detailed-evidence", { exact: true })).toBeVisible();
  await expect(facultyEvidence.getByText("REQ-066:attempts-rubric-results", { exact: true })).toBeVisible();
  await expect(facultyEvidence.getByText("REQ-066:historical-state-changes", { exact: true })).toBeVisible();
  const learnerFilters = page.getByRole("region", { name: /instructor learner filters/i });
  await expect(learnerFilters.getByRole("heading", { name: /instructor learner filters/i })).toBeVisible();
  await page.getByLabel(/^Assessment$/).selectOption("Failed attempt");
  await expect(learnerFilters.getByText(/sam rivera/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /course-level metrics/i })).toBeHidden();
  await expect(page.getByRole("heading", { name: /platform health/i })).toBeHidden();

  await switchAuthenticatedRole(page, "author");
  await expect(page.getByRole("heading", { name: /curriculum authors and course designers/i })).toBeVisible();
  await expect(page.getByText(/riley chen/i).first()).toBeVisible();
  await expect(page.getByText(/cloud curriculum blueprint/i).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /course design review/i })).toBeVisible();
  await page.getByLabel(/^Program$/).selectOption("Technology college");
  await expect(page.getByText(/linux foundations redesign/i).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /^managing cloud security$/i })).toBeHidden();
  await page.getByLabel(/^Publishing state$/).selectOption("Draft");
  await expect(page.getByText(/assessment alignment/i).first()).toBeVisible();
  await expect(page.getByText(/accessibility review/i).first()).toBeVisible();

  await switchAuthenticatedRole(page, "support");
  await expect(page.getByText(/support case command center/i)).toBeVisible();
  await expect(page.getByText("Route case", { exact: true })).toBeVisible();
  const newCaseForm = page.getByRole("region", { name: /REQ-286 new case form/i });
  await expect(newCaseForm).toBeVisible();
  await expect(newCaseForm).toContainText("New case form");
  await expect(newCaseForm.getByRole("combobox", { name: /^Case topic$/ })).toBeVisible();
  await expect(newCaseForm.getByRole("combobox", { name: /^Affected course$/ })).toBeVisible();
  await expect(newCaseForm.getByRole("combobox", { name: /^Case support team$/ })).toBeVisible();
  await expect(newCaseForm.getByRole("combobox", { name: /^Case urgency$/ })).toBeVisible();
  await expect(newCaseForm.getByRole("textbox", { name: /^Issue summary$/ })).toBeVisible();
  await expect(newCaseForm).toContainText("Target validation passed");
  await expect(newCaseForm).toContainText("Submitted cases start in Open status");
  await expect(newCaseForm).toContainText("REQ-286:new-case-form");
  await expect(newCaseForm).toContainText("REQ-286:new-case-target-validation");
  await newCaseForm.getByRole("button", { name: /create support case/i }).click();
  await expect(newCaseForm).toContainText("new support case ready to route");
  await page.getByRole("link", { name: /^Knowledge$/i }).click();
  await expect(page.getByRole("heading", { name: /support knowledge search/i })).toBeVisible();
  const supportPathFinder = page.getByRole("region", { name: /REQ-287 support path finder/i });
  await expect(supportPathFinder).toBeVisible();
  await expect(supportPathFinder).toContainText("Support path finder");
  await expect(supportPathFinder).toContainText("Assessment support");
  await expect(supportPathFinder).toContainText("Technical support");
  await expect(supportPathFinder).toContainText("Accessibility support");
  await expect(supportPathFinder).toContainText("Library resources");
  await expect(supportPathFinder).toContainText("Target validation passed");
  await expect(supportPathFinder).toContainText("Choose assessment support when the issue is tied to an assessment record");
  await expect(supportPathFinder).toContainText("Choose technical support when a system, device, browser, lab");
  await expect(supportPathFinder).toContainText("Choose accessibility support when the learner needs an accommodation");
  await expect(supportPathFinder).toContainText("Choose library resources when the question is about research");
  await expect(supportPathFinder).toContainText("REQ-287:support-path-decision");
  await expect(supportPathFinder).toContainText("REQ-287:support-path-target-validation");
  const technicalSupport = page.getByRole("region", { name: /REQ-282 technical support/i });
  await expect(technicalSupport).toBeVisible();
  await expect(technicalSupport).toContainText("Technical support");
  await expect(technicalSupport).toContainText("Courseware and login support");
  await expect(technicalSupport).toContainText("Lab and tool support");
  await expect(technicalSupport).toContainText("Target validation passed");
  await expect(technicalSupport).toContainText("REQ-282:technical-support-routing");
  await expect(technicalSupport).toContainText("REQ-282:technical-support-target-validation");
  const accessibilitySupport = page.getByRole("region", { name: /REQ-283 accessibility support/i });
  await expect(accessibilitySupport).toBeVisible();
  await expect(accessibilitySupport).toContainText("Accessibility support");
  await expect(accessibilitySupport).toContainText("Accommodation request support");
  await expect(accessibilitySupport).toContainText("Accessible materials support");
  await expect(accessibilitySupport).toContainText("Target validation passed");
  await expect(accessibilitySupport).toContainText("Accessibility support request includes student-facing accommodation need");
  await expect(accessibilitySupport).toContainText("Accessible materials request carries resource title, provider, barrier type");
  await expect(accessibilitySupport).toContainText("REQ-283:accessibility-support-routing");
  await expect(accessibilitySupport).toContainText("REQ-283:accessibility-support-target-validation");
  const libraryResources = page.getByRole("region", { name: /REQ-284 library resources/i });
  await expect(libraryResources).toBeVisible();
  await expect(libraryResources).toContainText("Library resources");
  await expect(libraryResources).toContainText("Research help and databases");
  await expect(libraryResources).toContainText("Citation and writing resources");
  await expect(libraryResources).toContainText("Target validation passed");
  await expect(libraryResources).toContainText("Library request includes course, research topic, source type");
  await expect(libraryResources).toContainText("Citation support request carries assignment context, citation style");
  await expect(libraryResources).toContainText("REQ-284:library-resource-routing");
  await expect(libraryResources).toContainText("REQ-284:library-resource-target-validation");
  await page.getByRole("link", { name: /^Cases$/i }).click();
  const openCases = page.getByRole("region", { name: /REQ-285 open cases/i });
  await expect(openCases).toBeVisible();
  await expect(openCases).toContainText("Open cases");
  await expect(openCases).toContainText("Open case queue");
  await expect(openCases).toContainText("Open case target validation");
  await expect(openCases).toContainText("Target validation passed");
  await expect(openCases).toContainText("1 active open case");
  await expect(openCases).toContainText("CASE-312: Assessment access");
  await expect(openCases).toContainText("Open cases remain visible in the support workspace");
  await expect(openCases).toContainText("REQ-285:open-case-queue");
  await expect(openCases).toContainText("REQ-285:open-case-target-validation");
  const caseStatusTracker = page.getByRole("region", { name: /REQ-289 student case status tracker/i });
  await expect(caseStatusTracker).toBeVisible();
  await expect(caseStatusTracker).toContainText("Track support cases");
  await expect(caseStatusTracker).toContainText("CASE-312: Assessment access");
  await expect(caseStatusTracker).toContainText("CASE-287: Linux lab connection");
  await expect(caseStatusTracker).toContainText("Assigned to assessment support for eligibility verification");
  await expect(caseStatusTracker).toContainText("Lab vendor session reset confirmed and learner notified");
  await expect(caseStatusTracker).toContainText("REQ-289:case-status-tracking");
  await expect(caseStatusTracker).toContainText("REQ-289:student-visible-status-history");
  await expect(page.getByRole("heading", { name: "Student support teams", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Student success support", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Technical learning support", exact: true })).toBeVisible();
  await page.getByLabel(/^Support team$/).selectOption("Technical learning support");
  const supportCaseList = page.getByRole("heading", { name: /^Support cases$/ }).locator("xpath=ancestor::section[1]");
  await expect(supportCaseList.getByText(/case-287: linux lab connection/i)).toBeVisible();
  await expect(supportCaseList.getByText(/case-312: assessment access/i)).toBeHidden();
  await expect(page.getByRole("heading", { name: /assessment operations teams/i })).toBeVisible();
  await expect(page.getByText(/assessment operations scheduling/i)).toBeVisible();
  await page.getByRole("link", { name: /^Knowledge$/i }).click();
  await page.getByLabel(/^Topic$/).selectOption("Accessibility resources");
  await expect(page.getByText(/accessibility accommodation request steps/i)).toBeVisible();

  await switchAuthenticatedRole(page, "admin");
  const adminConsole = page.getByRole("region", { name: /REQ-203 admin console/i });
  await expect(adminConsole).toBeVisible();
  await expect(adminConsole.getByRole("heading", { name: /admin console/i })).toBeVisible();
  await expect(adminConsole).toContainText("Access governance");
  await expect(adminConsole).toContainText("Curriculum governance");
  await expect(adminConsole).toContainText("Assessment operations");
  await expect(adminConsole).toContainText("Platform controls");
  await expect(adminConsole).toContainText("REQ-203:admin-console-shell");
  await expect(adminConsole).toContainText("REQ-203:governance-controls");
  await expect(adminConsole).toContainText("REQ-203:operational-observability");
  await expect(adminConsole).toContainText("REQ-540:admin-only-console-route");
  await expect(adminConsole).toContainText("REQ-540:role-scoped-admin-navigation");
  await expect(adminConsole).toContainText("REQ-540:unauthorized-admin-route-denial");
  await expect(adminConsole).toContainText("REQ-540:target-validation");
  await page.getByRole("link", { name: /curriculum content/i }).click();
  const policyRules = page.getByRole("region", { name: /REQ-205 assessment policy rule configuration admin/i });
  await expect(policyRules).toBeVisible();
  await expect(policyRules).toContainText("Policy rule versions");
  await expect(policyRules).toContainText("REQ-321:policy-rule-version-catalog");
  await expect(policyRules).toContainText("REQ-321:policy-rule-version-create");
  await expect(policyRules).toContainText("REQ-321:policy-rule-version-trace");
  const officialAcademicPolicyRules = policyRules.getByRole("region", { name: /REQ-629 official academic policy rules/i });
  await expect(officialAcademicPolicyRules).toContainText("Official academic policy rules");
  await expect(officialAcademicPolicyRules).toContainText("Target validation passed");
  await expect(officialAcademicPolicyRules).toContainText("Retakes");
  await expect(officialAcademicPolicyRules).toContainText("Appeals");
  await expect(officialAcademicPolicyRules).toContainText("Course acceleration");
  await expect(officialAcademicPolicyRules).toContainText("Term planning");
  await expect(officialAcademicPolicyRules).toContainText("Assessment eligibility");
  await expect(officialAcademicPolicyRules).toContainText("retake_wait_period");
  await expect(officialAcademicPolicyRules).toContainText("independent_review");
  await expect(officialAcademicPolicyRules).toContainText("mentor_review");
  await expect(officialAcademicPolicyRules).toContainText("mentor_authorization");
  await expect(officialAcademicPolicyRules).toContainText("active_attempt_blocker");
  await expect(officialAcademicPolicyRules).toContainText("REQ-629:official-academic-policy-rules");
  await expect(officialAcademicPolicyRules).toContainText("REQ-629:target-validation");
  await expect(officialAcademicPolicyRules).toContainText("REQ-629:trace-evidence");
  await policyRules.getByRole("button", { name: /edit/i }).nth(2).click();
  await expect(policyRules.getByRole("region", { name: /REQ-321 policy rule version history/i })).toContainText("v0.9");
  await policyRules.getByRole("button", { name: /create policy rule version/i }).click();
  await expect(policyRules.getByRole("region", { name: /REQ-321 policy rule version history/i })).toContainText("v0.10");
  await page.getByRole("link", { name: /platform health/i }).click();
  const dataResync = page.getByRole("region", { name: /REQ-209 admin data re-sync/i });
  await expect(dataResync).toBeVisible();
  await expect(dataResync.getByRole("heading", { name: /safe data re-sync/i })).toBeVisible();
  await expect(dataResync).toContainText("REQ-209:selected-record-resync");
  await expect(dataResync).toContainText("REQ-209:target-validation");
  await expect(dataResync).toContainText("REQ-209:safe-resync-audit");
  await expect(dataResync).toContainText("REQ-361:admin-action-elevated-permission");
  await expect(dataResync).toContainText("REQ-361:elevated-admin-action-audit");
  await expect(dataResync).toContainText("admin_action_elevated");
  await expect(dataResync).toContainText("REQ-362:sensitive-action-reason-code");
  await expect(dataResync).toContainText("REQ-362:reason-code-audit-evidence");
  await expect(dataResync).toContainText("data_quality_reconciliation");
  await expect(dataResync).toContainText("REQ-337:event-driven-async-workflow");
  await expect(dataResync).toContainText("REQ-339:workflow-idempotency-key");
  await expect(dataResync).toContainText("REQ-337:long-running-operation-lifecycle");
  await dataResync.getByLabel(/target type/i).selectOption("assessment");
  await dataResync.getByLabel(/record/i).selectOption("pa-cloud");
  await dataResync.getByRole("combobox", { name: /^reason code$/i }).selectOption("vendor_incident_recovery");
  await dataResync.getByRole("button", { name: /trigger re-sync/i }).click();
  await expect(dataResync).toContainText("assessment:pa-cloud");
  await expect(dataResync.getByRole("columnheader", { name: "Target" })).toBeVisible();
  await expect(dataResync.getByRole("columnheader", { name: "Source system" })).toBeVisible();
  await expect(dataResync.getByRole("columnheader", { name: "Workflow" })).toBeVisible();
  await expect(dataResync).toContainText("Assessment vendor");
  await expect(dataResync).toContainText("vendor_incident_recovery");
  await expect(dataResync).toContainText("Idempotency key");
  await expect(dataResync).toContainText("data-resync:assessment:pa-cloud");
  await expect(dataResync).toContainText("Queued");
  await expect(dataResync).toContainText("integration-long-running-operations");
  await expect(dataResync).toContainText("integration.async_workflow_queued");
  await page.getByRole("link", { name: /audit compliance/i }).click();
  await expect(page).toHaveURL(/\/admin\/audit-compliance$/);
  const auditCompliance = page.getByRole("region", { name: /REQ-222 audit and compliance/i });
  await expect(auditCompliance).toBeVisible();
  await expect(auditCompliance.getByRole("heading", { name: /^audit and compliance$/i })).toBeVisible();
  await expect(auditCompliance).toContainText("Audit records sampled");
  await expect(auditCompliance).toContainText("Admin change records");
  await expect(auditCompliance).toContainText("Retention policy");
  await expect(auditCompliance).toContainText("Canonical audit coverage");
  await expect(auditCompliance).toContainText("Compliance review packet");
  await expect(auditCompliance).toContainText("Retention and export controls");
  await expect(auditCompliance).toContainText("REQ-222:audit-control-coverage");
  await expect(auditCompliance).toContainText("REQ-222:compliance-review-readiness");
  await expect(auditCompliance).toContainText("REQ-222:retention-export-controls");
  const categoryRetention = auditCompliance.getByRole("region", { name: /REQ-228 data category retention policies/i });
  await expect(categoryRetention).toContainText("Academic records");
  await expect(categoryRetention).toContainText("Assessment artifacts");
  await expect(categoryRetention).toContainText("Support interactions");
  await expect(categoryRetention).toContainText("Operational telemetry");
  await expect(categoryRetention).toContainText("REQ-228:data-category-retention-policy");
  await expect(categoryRetention).toContainText("REQ-228:category-specific-retention-period");
  await expect(categoryRetention).toContainText("REQ-228:retention-disposition-governance");
  const complianceExport = auditCompliance.getByRole("region", { name: /REQ-374 authorized compliance data export/i });
  await expect(complianceExport).toContainText("Academic records compliance packet");
  await expect(complianceExport).toContainText("REQ-374:target-validation");
  await complianceExport.getByRole("button", { name: /queue export/i }).first().click();
  await expect(auditCompliance.getByRole("region", { name: /REQ-374 queued compliance exports/i })).toContainText("compliance.data_export_requested");
  await expect(auditCompliance.getByRole("region", { name: /REQ-374 trace evidence/i })).toContainText("Authorized compliance export");
  const policyGovernance = auditCompliance.getByRole("region", { name: /REQ-230 policy governance catalog/i });
  await expect(policyGovernance).toContainText("competency-progress-policy-v2");
  await expect(policyGovernance).toContainText("assessment-retake-appeal-policy-v3");
  await expect(policyGovernance).toContainText("wcag-inclusive-design-policy-v1");
  await expect(policyGovernance).toContainText("data-retention-and-redaction-policy-v1");
  await expect(policyGovernance).toContainText("REQ-230:policy-catalog");
  await expect(policyGovernance).toContainText("REQ-230:policy-ownership-review");
  await expect(policyGovernance).toContainText("REQ-230:policy-enforcement-trace");
  await expect(auditCompliance.getByRole("region", { name: /REQ-230 policies trace evidence/i })).toContainText("Policy enforcement trace");
  await page.getByRole("link", { name: /audit logs/i }).click();
  await expect(page).toHaveURL(/\/admin\/audit-logs$/);
  const adminAuditLogs = page.getByRole("region", { name: /REQ-208 admin audit logs/i });
  await expect(adminAuditLogs).toBeVisible();
  await expect(adminAuditLogs.getByRole("heading", { name: /^audit logs$/i })).toBeVisible();
  await expect(adminAuditLogs).toContainText("audit records");
  await expect(adminAuditLogs).toContainText("Event");
  await expect(adminAuditLogs).toContainText("Domain");
  await expect(adminAuditLogs).toContainText("Actor");
  await expect(adminAuditLogs).toContainText("Subject");
  await expect(adminAuditLogs).toContainText("Timestamp");
  await expect(adminAuditLogs).toContainText("integration.data_resync_requested");
  await expect(adminAuditLogs).toContainText("REQ-208:admin-audit-log-view");
  await expect(adminAuditLogs).toContainText("REQ-208:audit-event-traceability");
  await expect(adminAuditLogs).toContainText("REQ-226:authorized-admin-audit-search");
  const viewerEvidence = adminAuditLogs.getByRole("region", { name: /REQ-461 audit log viewer trace evidence/i });
  await expect(viewerEvidence).toBeVisible();
  await expect(viewerEvidence).toContainText("REQ-461:audit-log-viewer");
  await expect(viewerEvidence).toContainText("REQ-461:admin-scoped-viewer");
  await expect(viewerEvidence).toContainText("REQ-461:target-validation");
  await expect(viewerEvidence).toContainText("Target validation passed");
  const notStartedEvidence = adminAuditLogs.getByRole("region", { name: /REQ-462 not started workflow trace evidence/i });
  await expect(notStartedEvidence).toBeVisible();
  await expect(notStartedEvidence).toContainText("Not Started");
  await expect(notStartedEvidence).toContainText("REQ-462:not-started-workflow-state");
  await expect(notStartedEvidence).toContainText("REQ-462:not-started-status-semantics");
  await expect(notStartedEvidence).toContainText("REQ-462:target-validation");
  await expect(notStartedEvidence).toContainText("Target validation passed");
  const activeEvidence = adminAuditLogs.getByRole("region", { name: /REQ-465 active workflow trace evidence/i });
  await expect(activeEvidence).toBeVisible();
  await expect(activeEvidence).toContainText("Active");
  await expect(activeEvidence).toContainText("REQ-465:active-workflow-state");
  const underReviewEvidence = adminAuditLogs.getByRole("region", { name: /REQ-476 under review workflow trace evidence/i });
  await expect(underReviewEvidence).toBeVisible();
  await expect(underReviewEvidence).toContainText("Under Review");
  await expect(underReviewEvidence).toContainText("REQ-476:under-review-workflow-state");
  await expect(underReviewEvidence).toContainText("REQ-476:under-review-status-semantics");
  await expect(underReviewEvidence).toContainText("REQ-476:target-validation");
  await expect(underReviewEvidence).toContainText("Target validation passed");
  const appealedEvidence = adminAuditLogs.getByRole("region", { name: /REQ-477 appealed workflow trace evidence/i });
  await expect(appealedEvidence).toBeVisible();
  await expect(appealedEvidence).toContainText("Appealed");
  await expect(appealedEvidence).toContainText("REQ-477:appealed-workflow-state");
  await expect(appealedEvidence).toContainText("REQ-477:appealed-status-semantics");
  await expect(appealedEvidence).toContainText("REQ-477:target-validation");
  await expect(appealedEvidence).toContainText("Target validation passed");
  const appealedRequirementEvidence = adminAuditLogs.getByRole("region", { name: /REQ-489 appealed workflow trace evidence/i });
  await expect(appealedRequirementEvidence).toBeVisible();
  await expect(appealedRequirementEvidence).toContainText("Appealed");
  await expect(appealedRequirementEvidence).toContainText("REQ-489:appealed-workflow-state");
  await expect(appealedRequirementEvidence).toContainText("REQ-489:appealed-status-semantics");
  await expect(appealedRequirementEvidence).toContainText("REQ-489:target-validation");
  await expect(appealedRequirementEvidence).toContainText("Target validation passed");
  await expect(activeEvidence).toContainText("REQ-465:active-status-semantics");
  await expect(activeEvidence).toContainText("REQ-465:target-validation");
  await expect(activeEvidence).toContainText("Target validation passed");
  const completedEvidence = adminAuditLogs.getByRole("region", { name: /REQ-468 completed workflow trace evidence/i });
  await expect(completedEvidence).toBeVisible();
  await expect(completedEvidence).toContainText("Completed");
  await expect(completedEvidence).toContainText("REQ-468:completed-workflow-state");
  await expect(completedEvidence).toContainText("REQ-468:completed-status-semantics");
  await expect(completedEvidence).toContainText("REQ-468:target-validation");
  await expect(completedEvidence).toContainText("Target validation passed");
  const waivedEvidence = adminAuditLogs.getByRole("region", { name: /REQ-469 waived workflow trace evidence/i });
  await expect(waivedEvidence).toBeVisible();
  await expect(waivedEvidence).toContainText("Waived");
  await expect(waivedEvidence).toContainText("REQ-469:waived-workflow-state");
  await expect(waivedEvidence).toContainText("REQ-469:waived-status-semantics");
  await expect(waivedEvidence).toContainText("REQ-469:target-validation");
  await expect(waivedEvidence).toContainText("Target validation passed");
  const waivedPolicyEvidence = adminAuditLogs.getByRole("region", { name: /REQ-478 waived policy trace evidence/i });
  await expect(waivedPolicyEvidence).toBeVisible();
  await expect(waivedPolicyEvidence).toContainText("Waived");
  await expect(waivedPolicyEvidence).toContainText("REQ-478:waived-policy-state");
  await expect(waivedPolicyEvidence).toContainText("REQ-478:waived-status-semantics");
  await expect(waivedPolicyEvidence).toContainText("REQ-478:target-validation");
  await expect(waivedPolicyEvidence).toContainText("Target validation passed");
  const notEligiblePolicyEvidence = adminAuditLogs.getByRole("region", { name: /REQ-479 not eligible policy trace evidence/i });
  await expect(notEligiblePolicyEvidence).toBeVisible();
  await expect(notEligiblePolicyEvidence).toContainText("Not Eligible");
  await expect(notEligiblePolicyEvidence).toContainText("REQ-479:not-eligible-policy-state");
  await expect(notEligiblePolicyEvidence).toContainText("REQ-479:not-eligible-status-semantics");
  await expect(notEligiblePolicyEvidence).toContainText("REQ-479:target-validation");
  await expect(notEligiblePolicyEvidence).toContainText("Target validation passed");
  const eligiblePolicyEvidence = adminAuditLogs.getByRole("region", { name: /REQ-480 eligible policy trace evidence/i });
  await expect(eligiblePolicyEvidence).toBeVisible();
  await expect(eligiblePolicyEvidence).toContainText("Eligible");
  await expect(eligiblePolicyEvidence).toContainText("REQ-480:eligible-policy-state");
  await expect(eligiblePolicyEvidence).toContainText("REQ-480:eligible-status-semantics");
  await expect(eligiblePolicyEvidence).toContainText("REQ-480:target-validation");
  await expect(eligiblePolicyEvidence).toContainText("Target validation passed");
  const scheduledPolicyEvidence = adminAuditLogs.getByRole("region", { name: /REQ-481 scheduled policy trace evidence/i });
  await expect(scheduledPolicyEvidence).toBeVisible();
  await expect(scheduledPolicyEvidence).toContainText("Scheduled");
  await expect(scheduledPolicyEvidence).toContainText("REQ-481:scheduled-policy-state");
  await expect(scheduledPolicyEvidence).toContainText("REQ-481:scheduled-status-semantics");
  await expect(scheduledPolicyEvidence).toContainText("REQ-481:target-validation");
  await expect(scheduledPolicyEvidence).toContainText("Target validation passed");
  const inProgressEvidence = adminAuditLogs.getByRole("region", { name: /REQ-482 in progress workflow trace evidence/i });
  await expect(inProgressEvidence).toBeVisible();
  await expect(inProgressEvidence).toContainText("In Progress");
  await expect(inProgressEvidence).toContainText("REQ-482:in-progress-workflow-state");
  await expect(inProgressEvidence).toContainText("REQ-482:in-progress-status-semantics");
  await expect(inProgressEvidence).toContainText("REQ-482:target-validation");
  await expect(inProgressEvidence).toContainText("Target validation passed");
  const submittedEvidence = adminAuditLogs.getByRole("region", { name: /REQ-483 submitted workflow trace evidence/i });
  await expect(submittedEvidence).toBeVisible();
  await expect(submittedEvidence).toContainText("Submitted");
  await expect(submittedEvidence).toContainText("REQ-483:submitted-workflow-state");
  await expect(submittedEvidence).toContainText("REQ-483:submitted-status-semantics");
  await expect(submittedEvidence).toContainText("REQ-483:target-validation");
  await expect(submittedEvidence).toContainText("Target validation passed");
  const inReviewEvidence = adminAuditLogs.getByRole("region", { name: /REQ-484 in review workflow trace evidence/i });
  await expect(inReviewEvidence).toBeVisible();
  await expect(inReviewEvidence).toContainText("In Review");
  await expect(inReviewEvidence).toContainText("REQ-484:in-review-workflow-state");
  await expect(inReviewEvidence).toContainText("REQ-484:in-review-status-semantics");
  await expect(inReviewEvidence).toContainText("REQ-484:target-validation");
  await expect(inReviewEvidence).toContainText("Target validation passed");
  const passedEvidence = adminAuditLogs.getByRole("region", { name: /REQ-485 passed workflow trace evidence/i });
  await expect(passedEvidence).toBeVisible();
  await expect(passedEvidence).toContainText("Passed");
  await expect(passedEvidence).toContainText("REQ-485:passed-workflow-state");
  await expect(passedEvidence).toContainText("REQ-485:passed-status-semantics");
  await expect(passedEvidence).toContainText("REQ-485:target-validation");
  await expect(passedEvidence).toContainText("Target validation passed");
  const notPassedEvidence = adminAuditLogs.getByRole("region", { name: /REQ-486 not passed workflow trace evidence/i });
  await expect(notPassedEvidence).toBeVisible();
  await expect(notPassedEvidence).toContainText("Not Passed");
  await expect(notPassedEvidence).toContainText("REQ-486:not-passed-workflow-state");
  await expect(notPassedEvidence).toContainText("REQ-486:not-passed-status-semantics");
  await expect(notPassedEvidence).toContainText("REQ-486:target-validation");
  await expect(notPassedEvidence).toContainText("Target validation passed");
  const revisionNeededEvidence = adminAuditLogs.getByRole("region", { name: /REQ-487 revision needed workflow trace evidence/i });
  await expect(revisionNeededEvidence).toBeVisible();
  await expect(revisionNeededEvidence).toContainText("Revision Needed");
  await expect(revisionNeededEvidence).toContainText("REQ-487:revision-needed-workflow-state");
  await expect(revisionNeededEvidence).toContainText("REQ-487:revision-needed-status-semantics");
  await expect(revisionNeededEvidence).toContainText("REQ-487:target-validation");
  await expect(revisionNeededEvidence).toContainText("Target validation passed");
  const attemptedEvidence = adminAuditLogs.getByRole("region", { name: /REQ-473 attempted workflow trace evidence/i });
  await expect(attemptedEvidence).toBeVisible();
  await expect(attemptedEvidence).toContainText("Attempted");
  await expect(attemptedEvidence).toContainText("REQ-473:attempted-workflow-state");
  await expect(attemptedEvidence).toContainText("REQ-473:attempted-status-semantics");
  await expect(attemptedEvidence).toContainText("REQ-473:target-validation");
  await expect(attemptedEvidence).toContainText("Target validation passed");
  const readyEvidence = adminAuditLogs.getByRole("region", { name: /REQ-472 ready requirement trace evidence/i });
  await expect(readyEvidence).toBeVisible();
  await expect(readyEvidence).toContainText("Ready");
  await expect(readyEvidence).toContainText("REQ-472:ready-requirement-state");
  await expect(readyEvidence).toContainText("REQ-472:ready-status-semantics");
  await expect(readyEvidence).toContainText("REQ-472:target-validation");
  await expect(readyEvidence).toContainText("Target validation passed");
  const demonstratedEvidence = adminAuditLogs.getByRole("region", { name: /REQ-474 demonstrated requirement trace evidence/i });
  await expect(demonstratedEvidence).toBeVisible();
  await expect(demonstratedEvidence).toContainText("Demonstrated");
  await expect(demonstratedEvidence).toContainText("REQ-474:demonstrated-requirement-state");
  await expect(demonstratedEvidence).toContainText("REQ-474:demonstrated-status-semantics");
  await expect(demonstratedEvidence).toContainText("REQ-474:target-validation");
  await expect(demonstratedEvidence).toContainText("Target validation passed");
  const dataTable = adminAuditLogs.getByRole("region", { name: /REQ-446 data table/i });
  await expect(dataTable).toBeVisible();
  await expect(dataTable.getByRole("table")).toBeVisible();
  await expect(dataTable.getByRole("columnheader", { name: /Event/i })).toHaveAttribute("aria-sort", "none");
  await dataTable.getByRole("button", { name: /sort by timestamp/i }).click();
  await expect(dataTable.getByRole("columnheader", { name: /Timestamp/i })).toHaveAttribute("aria-sort", "ascending");
  await dataTable.getByRole("button", { name: /sort by timestamp/i }).click();
  await expect(dataTable.getByRole("columnheader", { name: /Timestamp/i })).toHaveAttribute("aria-sort", "descending");
  await expect(dataTable).toContainText("REQ-446:data-table-structure");
  await expect(dataTable).toContainText("REQ-446:data-table-filter-sort");
  await expect(dataTable).toContainText("REQ-446:target-validation");
  const filterBar = adminAuditLogs.getByRole("region", { name: /REQ-447 filter bar/i });
  await expect(filterBar).toBeVisible();
  await expect(filterBar.getByRole("searchbox", { name: /search audit logs/i })).toBeVisible();
  await expect(filterBar.getByRole("combobox", { name: /domain/i })).toHaveValue("All domains");
  await expect(filterBar.getByRole("combobox", { name: /source/i })).toHaveValue("All sources");
  await expect(filterBar.getByRole("combobox", { name: /reason/i })).toHaveValue("All reasons");
  await expect(filterBar).toContainText("REQ-447:filter-bar");
  await expect(filterBar).toContainText("REQ-447:filtered-table-workflow");
  await expect(filterBar).toContainText("REQ-447:target-validation");
  const searchInputEvidence = filterBar.getByRole("region", { name: /REQ-448 search input trace evidence/i });
  await expect(searchInputEvidence).toBeVisible();
  await expect(searchInputEvidence).toContainText("REQ-448:search-input");
  await expect(searchInputEvidence).toContainText("REQ-448:search-input-filtering");
  await expect(searchInputEvidence).toContainText("REQ-448:target-validation");
  await expect(searchInputEvidence).toContainText("Target validation passed");
  await filterBar.getByRole("combobox", { name: /domain/i }).selectOption("integration");
  await expect(filterBar).toContainText("Showing 2 of");
  await expect(dataTable).toContainText("integration.data_resync_requested");
  await expect(dataTable).not.toContainText("student.logged_in");
  await filterBar.getByRole("button", { name: /clear/i }).click();
  await expect(filterBar.getByRole("button", { name: /clear/i })).toBeDisabled();
  const auditSearchInput = adminAuditLogs.getByRole("searchbox", { name: /search audit logs/i });
  await expect(auditSearchInput).toHaveAttribute("type", "search");
  await expect(auditSearchInput).toHaveAttribute("placeholder", "Search event, actor, subject, reason, or state");
  await auditSearchInput.fill("integration.data_resync_requested");
  await expect(adminAuditLogs).toContainText("1 search matches");
  await expect(adminAuditLogs).toContainText("integration.data_resync_requested");
  await expect(dataTable).not.toContainText("student.logged_in");
  await expect(adminAuditLogs).toContainText("REQ-211:admin-change-audit-log");
  await expect(adminAuditLogs).toContainText("Admin change log");
  await expect(adminAuditLogs).toContainText("Reason");
  await expect(adminAuditLogs).toContainText("Previous state");
  await expect(adminAuditLogs).toContainText("New state");
  const progressComparison = adminAuditLogs.getByRole("region", { name: /REQ-623 progress state comparison/i });
  await expect(progressComparison).toBeVisible();
  await expect(progressComparison).toContainText("Compare old and new progress state values");
  await expect(progressComparison).toContainText("Old progress state");
  await expect(progressComparison).toContainText("New progress state");
  await expect(progressComparison).toContainText("Changed fields");
  await expect(progressComparison).toContainText("status");
  const progressComparisonEvidence = progressComparison.getByRole("region", { name: /REQ-623 compare progress state trace evidence/i });
  await expect(progressComparisonEvidence).toContainText("REQ-623:progress-state-comparison");
  await expect(progressComparisonEvidence).toContainText("REQ-623:old-new-state-fields");
  await expect(progressComparisonEvidence).toContainText("REQ-623:target-validation");
  await expect(progressComparisonEvidence).toContainText("Target validation passed");
  await expect(adminAuditLogs).toContainText("Administrator requested scoped re-sync for Cloud Architecture after target validation with reason code vendor_incident_recovery.");
  await expect(adminAuditLogs).toContainText("reasonCode: Missing");
  await expect(adminAuditLogs).toContainText("reasonCode: vendor_incident_recovery");
  await expect(adminAuditLogs).toContainText("syncStatus: No queued admin re-sync");
  await expect(adminAuditLogs).toContainText("syncStatus: Queued");
  await page.getByRole("link", { name: /integration health/i }).click();
  await expect(page.getByRole("heading", { level: 1, name: /integration health/i })).toBeVisible();
  const dedicatedIntegrationHealth = page.getByRole("region", { name: /REQ-206 admin integration health REQ-505 admin integration health REQ-606 admin integration health REQ-622 integration health dashboard/i });
  await expect(dedicatedIntegrationHealth).toBeVisible();
  await expect(dedicatedIntegrationHealth).toContainText("REQ-505:admin-integration-health-page");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-505:target-validation");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-606:admin-integration-health-page");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-606:target-validation");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-622:integration-health-dashboard");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-622:target-validation");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-508:real-proctoring-vendor-integration");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-508:target-validation");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-528:real-assessment-proctoring-vendor-adapter");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-528:target-validation");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-509:real-salesforce-integration");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-509:target-validation");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-510:real-sis-integration");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-510:target-validation");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-620:sis-adapter");
  await expect(dedicatedIntegrationHealth).toContainText("REQ-620:target-validation");
  await expect(page.getByLabel("Integration health adapters")).toContainText("Open edX adapter - Mock adapter");
  await expect(page.getByLabel("Integration health adapters")).toContainText("Proctoring vendor adapter - Healthy");
  await expect(page.getByLabel("Integration health adapters")).toContainText("Meazure Learning ProctorU");
  await expect(page.getByLabel("Integration health adapters")).toContainText("env:PROCTORU_CLIENT_ID");
  await expect(page.getByLabel("Integration health adapters")).toContainText("Salesforce/contact-center adapter - Healthy");
  await expect(page.getByLabel("Integration health adapters")).toContainText("Salesforce Service Cloud");
  await expect(page.getByLabel("Integration health adapters")).toContainText("SIS adapter - Healthy");
  await expect(page.getByLabel("Integration health adapters")).toContainText("Ellucian Banner SIS");
  await expect(page.getByLabel("Integration health adapters")).toContainText("env:SIS_CLIENT_ID");
  await expect(page.getByLabel("Integration health adapters")).toContainText("env:SALESFORCE_CLIENT_ID");
  await expect(page.getByLabel("Integration health adapters")).toContainText(/integration\.request_failed: 503 vendor unavailable/i);
  await page.getByRole("link", { name: /platform health/i }).click();
  await expect(page.getByRole("heading", { level: 1, name: /platform health/i })).toBeVisible();
  const integrationHealth = page.getByRole("region", { name: /REQ-206 admin integration health/i });
  await expect(integrationHealth).toBeVisible();
  await expect(integrationHealth.getByRole("heading", { name: /admin integration health/i })).toBeVisible();
  await expect(integrationHealth).toContainText("REQ-206:admin-integration-health");
  await expect(integrationHealth).toContainText("REQ-206:integration-health-triage");
  await expect(page.getByLabel("Integration health adapters")).toContainText("Open edX adapter - Mock adapter");
  await expect(page.getByLabel("Integration health adapters")).toContainText("Proctoring vendor adapter - Healthy");
  await expect(page.getByLabel("Integration health adapters")).toContainText(/integration\.request_failed: 503 vendor unavailable/i);
  await expect(page.getByText("instructor.study_plan_recommended", { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/instructor:Prof\. Nia Brooks/i).first()).toBeVisible();
  await expect(page.getByText(/student:Sam Rivera/i).first()).toBeVisible();
  await page.getByRole("link", { name: /role assignments/i }).click();
  await expect(page.getByText(/curriculum author, course designer/i)).toBeVisible();
  await expect(page.getByText(/assessment faculty, instructor/i)).toBeVisible();
  await expect(page.getByText(/academic operations administrator/i).first()).toBeVisible();
  await expect(page.getByText(/assessment operations, student support, admin/i)).toBeVisible();
  await expect(page.getByText(/student success support, accessibility support/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /academic operations administrators/i })).toBeVisible();
  await expect(page.getByText(/academic calendar and term operations/i)).toBeVisible();
  await expect(page.getByText(/enrollment and records operations/i)).toBeVisible();
  await expect(page.getByText(/approve term policy exceptions/i)).toBeVisible();
  await expect(page.getByText(/engineering, devops, data, platform maintenance/i)).toBeVisible();
  await page.getByRole("link", { name: /platform health/i }).click();
  await expect(page.getByRole("heading", { name: /platform maintenance teams/i })).toBeVisible();
  await expect(page.getByText(/engineering reliability/i)).toBeVisible();
  await expect(page.getByText(/devops platform operations/i)).toBeVisible();
  await expect(page.getByText(/data platform stewardship/i)).toBeVisible();
  await expect(page.getByText(/platform integrations/i)).toBeVisible();
  await expect(page.getByText("Maintain service health", { exact: true })).toBeVisible();
  await expect(page.getByText("Operate deployment pipelines", { exact: true })).toBeVisible();
  await expect(page.getByText("Monitor event ingestion", { exact: true })).toBeVisible();
  await expect(page.getByText("Maintain integration adapters", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /curriculum content/i }).click();
  const curriculumAdmin = page.getByRole("region", { name: /REQ-159 curriculum and content admin/i });
  await expect(curriculumAdmin).toBeVisible();
  await expect(curriculumAdmin.getByRole("heading", { name: /curriculum and content admin/i })).toBeVisible();
  await expect(curriculumAdmin).toContainText("Content records");
  await expect(curriculumAdmin).toContainText("Open edX");
  await expect(curriculumAdmin).toContainText("Third-party labs");
  await expect(curriculumAdmin).toContainText("Provider metadata mapping required before publishing");
  await expect(curriculumAdmin).toContainText("Publishing review queue");
  await expect(curriculumAdmin).toContainText("CCA-291 - Managing Cloud Security");
  await expect(curriculumAdmin).toContainText("REQ-159:curriculum-content-inventory");
  await expect(curriculumAdmin).toContainText("REQ-159:curriculum-content-review");
  await expect(curriculumAdmin).toContainText("REQ-159:curriculum-content-governance");
  await page.getByLabel(/^Admin content program$/).selectOption("Security programs");
  await expect(curriculumAdmin).toContainText("Managing Cloud Security");
  await expect(curriculumAdmin.getByText("Cloud Architecture")).toBeHidden();
  const competencyAdmin = page.getByRole("region", { name: /REQ-160 competency definition admin/i });
  await expect(competencyAdmin).toBeVisible();
  await expect(competencyAdmin).toContainText("CLOUD-RES-001");
  await expect(competencyAdmin).toContainText("LINUX-IAM-002");
  await expect(competencyAdmin).toContainText("REQ-160:competency-definition-create");
  await expect(competencyAdmin).toContainText("REQ-160:competency-definition-edit");
  await competencyAdmin.getByRole("button", { name: /new definition/i }).click();
  await page.getByLabel(/^Competency code$/).fill("SEC-IAM-003");
  await page.getByLabel(/^Competency title$/).fill("Apply least privilege policies");
  await page.getByLabel(/^Competency description$/).fill("Learner applies least privilege policies across cloud access scenarios.");
  await page.getByLabel(/^Competency domain$/).fill("Managing Cloud Security");
  await page.getByLabel(/^Competency owner$/).fill("Miguel Torres");
  await page.getByLabel(/^Competency status$/).selectOption("Active");
  await page.getByLabel(/^Mapped courses$/).fill("Managing Cloud Security");
  await page.getByLabel(/^Evidence standard$/).fill("Scenario assessment evidence must demonstrate least privilege role design.");
  await competencyAdmin.getByRole("button", { name: /create definition/i }).click();
  await expect(competencyAdmin).toContainText("SEC-IAM-003");
  await expect(competencyAdmin).toContainText("Apply least privilege policies");
  const unitMappingAdmin = page.getByRole("region", { name: /REQ-161 learning unit competency mapping admin/i });
  await expect(unitMappingAdmin).toBeVisible();
  await expect(unitMappingAdmin).toContainText("Learning unit competency mapping");
  await expect(unitMappingAdmin).toContainText("Cost, reliability, and operations tradeoffs");
  await expect(unitMappingAdmin).toContainText("No competencies mapped");
  await expect(unitMappingAdmin).toContainText("REQ-161:learning-unit-mapping-catalog");
  await expect(unitMappingAdmin).toContainText("REQ-161:learning-unit-competency-map");
  await expect(unitMappingAdmin).toContainText("REQ-161:learning-unit-mapping-validation");
  await unitMappingAdmin.getByRole("button", { name: /map/i }).nth(1).click();
  await unitMappingAdmin.getByRole("button", { name: /save mapping/i }).click();
  await expect(unitMappingAdmin).toContainText("At least one competency must be mapped");
  await unitMappingAdmin.getByLabel(/LINUX-IAM-002 - Manage users/i).check();
  await unitMappingAdmin.getByRole("button", { name: /save mapping/i }).click();
  await expect(unitMappingAdmin).toContainText("3 of 3 units mapped");
  const mappingVersionAdmin = page.getByRole("region", { name: /REQ-164 course-content mapping version admin/i });
  await expect(mappingVersionAdmin).toBeVisible();
  await expect(mappingVersionAdmin.getByRole("heading", { name: /course-content mapping versions/i })).toBeVisible();
  await expect(mappingVersionAdmin).toContainText("mapping-2026.08-draft");
  await expect(mappingVersionAdmin).toContainText("Cost, reliability, and operations tradeoffs: CLOUD-SVC-002");
  await expect(mappingVersionAdmin).toContainText("REQ-164:mapping-version-catalog");
  await expect(mappingVersionAdmin).toContainText("REQ-164:mapping-version-publication");
  await expect(mappingVersionAdmin).toContainText("REQ-164:mapping-version-validation");
  await page.getByLabel(/^Mapping entries$/).fill("");
  await mappingVersionAdmin.getByRole("button", { name: /publish mapping version/i }).click();
  await expect(mappingVersionAdmin).toContainText("At least one content-to-competency mapping entry is required");
  await page.getByLabel(/^Mapping entries$/).fill("Managed service decision patterns | block-v1:WGU+D338+2026_T2+type@video+block@service-video | CLOUD-SVC-002");
  await mappingVersionAdmin.getByRole("button", { name: /publish mapping version/i }).click();
  await expect(mappingVersionAdmin).toContainText("mapping-2026.08");
  await expect(mappingVersionAdmin).toContainText("Managed service decision patterns: CLOUD-SVC-002");
  const contentEffectivenessAdmin = page.getByRole("region", { name: /REQ-163 content effectiveness metrics admin/i });
  await expect(contentEffectivenessAdmin).toBeVisible();
  await expect(contentEffectivenessAdmin.getByRole("heading", { name: /content effectiveness metrics/i })).toBeVisible();
  await expect(contentEffectivenessAdmin).toContainText("Avg completion");
  await expect(contentEffectivenessAdmin).toContainText("Gap closure");
  await expect(contentEffectivenessAdmin).toContainText("Fault domains and recovery objectives");
  await expect(contentEffectivenessAdmin).toContainText("Cost, reliability, and operations tradeoffs");
  await expect(contentEffectivenessAdmin).toContainText("58% assessment pass rate");
  await expect(contentEffectivenessAdmin).toContainText("Send to curriculum review queue with assessment example refresh.");
  await expect(contentEffectivenessAdmin).toContainText("REQ-163:content-effectiveness-dashboard");
  await expect(contentEffectivenessAdmin).toContainText("REQ-163:content-effectiveness-metric");
  await expect(contentEffectivenessAdmin).toContainText("REQ-163:content-effectiveness-filter");
  await expect(contentEffectivenessAdmin).toContainText("REQ-539:content-effectiveness-analytics");
  await expect(contentEffectivenessAdmin).toContainText("REQ-539:outcome-linked-content-measures");
  await expect(contentEffectivenessAdmin).toContainText("REQ-539:target-validation");
  const curriculumDashboard = page.getByRole("region", { name: /REQ-200 curriculum dashboard assessment patterns/i });
  await expect(curriculumDashboard).toBeVisible();
  await expect(curriculumDashboard.getByRole("heading", { name: /curriculum dashboard/i })).toBeVisible();
  const assessmentPatterns = page.getByRole("region", { name: /REQ-200 assessment pattern table/i });
  await expect(assessmentPatterns).toBeVisible();
  await expect(curriculumDashboard).toContainText("Assessment patterns");
  await expect(curriculumDashboard).toContainText("First-attempt pass");
  await expect(curriculumDashboard).toContainText("Revision rate");
  await expect(assessmentPatterns).toContainText("Cloud architecture performance task");
  await expect(assessmentPatterns).toContainText("Cost, reliability, and operations tradeoffs");
  await expect(assessmentPatterns).toContainText("58% first-attempt pass rate");
  await expect(assessmentPatterns).toContainText("34% revision rate");
  await expect(assessmentPatterns).toContainText("Managed-service tradeoff rationale");
  await expect(assessmentPatterns).toContainText("Refresh examples and add a practice decision checkpoint before submission.");
  await expect(curriculumDashboard).toContainText("REQ-200:curriculum-dashboard");
  await expect(curriculumDashboard).toContainText("REQ-200:assessment-pattern");
  await expect(curriculumDashboard).toContainText("REQ-200:effectiveness-assessment-alignment");
  await page.getByLabel(/^Effectiveness status$/).selectOption("Needs intervention");
  await expect(contentEffectivenessAdmin).toContainText("Cost, reliability, and operations tradeoffs");
  await expect(contentEffectivenessAdmin.getByText("Fault domains and recovery objectives")).toHaveCount(0);
  await page.getByRole("link", { name: /platform health/i }).click();
  await expect(page.getByRole("heading", { level: 1, name: /platform health/i })).toBeVisible();
  await expect(page.getByText(/open edx adapter/i)).toBeVisible();
  await expect(page.getByText(/assessment vendor adapter/i)).toBeVisible();
  await expect(page.getByText(/third-party tool adapter/i)).toBeVisible();
  await expect(page.getByText(/proctoring vendor adapter/i).last()).toBeVisible();
  await expect(page.getByText(/salesforce\/contact-center adapter/i).first()).toBeVisible();
  await expect(page.getByText("SIS adapter - Healthy")).toBeVisible();
  await expect(page.getByText(/data warehouse adapter - mock adapter/i)).toBeVisible();
  await expect(page.getByText(/api latency/i).first()).toBeVisible();
  await expect(page.getByText(/compared with tightly coupled lms-only architecture/i)).toBeVisible();
  await expect(page.getByText(/adapter fallbacks, degraded-state reporting/i)).toBeVisible();
  await expect(page.getByText(/versioned adapter contracts let open edx/i)).toBeVisible();
  await expect(page.getByText(/canonical event streams and normalized analytics models extract/i)).toBeVisible();
  await page.getByRole("link", { name: /^Reporting Warehouse$/ }).click();
  const reportingWarehouse = page.getByRole("region", { name: /REQ-515 full reporting warehouse evidence/i });
  await expect(reportingWarehouse).toBeVisible();
  await expect(reportingWarehouse).toContainText("Target validation Passed");
  await expect(reportingWarehouse).toContainText("analytics.fact_learning_activity");
  await expect(reportingWarehouse).toContainText("analytics.fact_assessment_outcome");
  await expect(reportingWarehouse).toContainText("analytics.fact_competency_progress");
  await expect(reportingWarehouse).toContainText("Canonical event fact loader");
  await expect(reportingWarehouse).toContainText("Reporting mart refresh");
  await expect(reportingWarehouse).toContainText("Privacy and role scope");
  await expect(reportingWarehouse).toContainText("REQ-515:full-reporting-warehouse");
  await expect(reportingWarehouse).toContainText("REQ-515:warehouse-loads");
  await expect(reportingWarehouse).toContainText("REQ-515:warehouse-governance");
  await expect(reportingWarehouse).toContainText("REQ-515:target-validation");
  const accreditationExports = page.getByRole("region", { name: /REQ-551 accreditation reporting exports/i });
  await expect(accreditationExports).toBeVisible();
  await expect(accreditationExports).toContainText("Target validation Passed");
  await expect(accreditationExports).toContainText("Program outcomes accreditation packet");
  await expect(accreditationExports).toContainText("State progress reporting extract");
  await expect(accreditationExports).toContainText("Board accreditation summary");
  await expect(accreditationExports).toContainText("analytics.fact_competency_progress");
  await expect(accreditationExports).toContainText("lineage manifest");
  await expect(accreditationExports).toContainText("REQ-551:accreditation-reporting-export");
  await expect(accreditationExports).toContainText("REQ-551:export-validation");
  await expect(accreditationExports).toContainText("REQ-551:target-validation");
  const assessmentQuality = page.getByRole("region", { name: /REQ-548 assessment quality analytics/i });
  await expect(assessmentQuality).toBeVisible();
  await expect(assessmentQuality).toContainText("Target validation Passed");
  await expect(assessmentQuality).toContainText("Avg first-attempt pass");
  await expect(assessmentQuality).toContainText("Cloud architecture performance task");
  await expect(assessmentQuality).toContainText("82% rubric agreement");
  await expect(assessmentQuality).toContainText("Tradeoff criterion scores vary across evaluators");
  await expect(assessmentQuality).toContainText("Calibrate rubric examples");
  await expect(assessmentQuality).toContainText("REQ-548:assessment-quality-analytics");
  await expect(assessmentQuality).toContainText("REQ-548:quality-signal-aggregation");
  await expect(assessmentQuality).toContainText("REQ-548:target-validation");
  const warehouseIngestion = page.getByRole("region", { name: /REQ-538 data warehouse ingestion evidence/i });
  await expect(warehouseIngestion).toBeVisible();
  await expect(warehouseIngestion).toContainText("Target validation Passed");
  await expect(warehouseIngestion).toContainText("Learning activity event ingestion");
  await expect(warehouseIngestion).toContainText("Assessment outcome ingestion");
  await expect(warehouseIngestion).toContainText("analytics.dim_student_program");
  await expect(warehouseIngestion).toContainText("Source-to-target routing");
  await expect(warehouseIngestion).toContainText("REQ-538:data-warehouse-ingestion");
  await expect(warehouseIngestion).toContainText("REQ-538:target-validation");
  await expect(warehouseIngestion).toContainText("REQ-538:trace-evidence");
  await page.getByRole("link", { name: /^Platform Health$/ }).click();
  await expect(page.getByRole("region", { name: /REQ-056 consistent progress calculation evidence/i })).toBeVisible();
  await expect(page.getByText(/student portal, mentor dashboard, and reporting APIs use 3 of 20 completed CUs for 15% degree progress/i)).toBeVisible();
  await expect(page.getByText("REQ-056:shared-progress-calculation", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-056:consistent-progress-read-models", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-038 upgradeability guardrail evidence/i })).toBeVisible();
  await expect(page.getByText(/Platform-specific behavior uses extension points/i)).toBeVisible();
  await expect(page.getByText("Extension points over forks", { exact: true })).toBeVisible();
  await expect(page.getByText("Platform workflows outside LMS core", { exact: true })).toBeVisible();
  await expect(page.getByText("Versioned contracts and migration notes", { exact: true })).toBeVisible();
  await expect(page.getByText(/Avoids: Forked Open edX courseware templates/i)).toBeVisible();
  await expect(page.getByText(/REQ-038:versioned-contracts/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-022 WGU platform value evidence/i })).toBeVisible();
  await expect(page.getByText(/Courseware is one platform component/i)).toBeVisible();
  await expect(page.getByText("Courseware", { exact: true })).toBeVisible();
  await expect(page.getByText("Degree planning", { exact: true })).toBeVisible();
  await expect(page.getByText("Competency tracking", { exact: true })).toBeVisible();
  await expect(page.getByText("Assessment orchestration", { exact: true })).toBeVisible();
  await expect(page.getByText("Mentoring", { exact: true })).toBeVisible();
  await expect(page.getByText("Analytics", { exact: true })).toBeVisible();
  await expect(page.getByText("Student support", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-020 WGU Open edX public discussion evidence/i })).toBeVisible();
  await expect(page.getByText("Better data extraction", { exact: true })).toBeVisible();
  await expect(page.getByText("Libraries of atomic learning units", { exact: true })).toBeVisible();
  await expect(page.getByText("Improved upgrade experience", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-021 Open edX documented platform stack evidence/i })).toBeVisible();
  await expect(page.getByText(/Open edX documents Django as the primary backend services framework/i)).toBeVisible();
  await expect(page.getByText(/Open edX documents frontend applications as React apps/i)).toBeVisible();
  await expect(page.getByText(/Python\/Django\/React target stack/i)).toBeVisible();
  const openEdxUsageScope = page.getByRole("region", { name: /REQ-626 Open edX integration usage scope evidence/i });
  await expect(openEdxUsageScope).toBeVisible();
  await expect(openEdxUsageScope).toContainText("LMS");
  await expect(openEdxUsageScope).toContainText("Already used");
  await expect(openEdxUsageScope).toContainText("MFEs");
  await expect(openEdxUsageScope).toContainText("Planned");
  await expect(openEdxUsageScope).toContainText("Content APIs");
  await expect(openEdxUsageScope).toContainText("Event tracking");
  await expect(openEdxUsageScope).toContainText("REQ-626:target-validation");
  const assessmentProviderPriority = page.getByRole("region", { name: /REQ-627 assessment vendor and proctoring provider priority evidence/i });
  await expect(assessmentProviderPriority).toBeVisible();
  await expect(assessmentProviderPriority).toContainText("Meazure Learning");
  await expect(assessmentProviderPriority).toContainText("ProctorU");
  await expect(assessmentProviderPriority).toContainText("Supported first");
  await expect(assessmentProviderPriority).toContainText("Performance assessment evaluator workflow");
  await expect(assessmentProviderPriority).toContainText("REQ-627:target-validation");
  const salesforceV1Scope = page.getByRole("region", { name: /REQ-628 Salesforce v1 required scope evidence/i });
  await expect(salesforceV1Scope).toBeVisible();
  await expect(salesforceV1Scope).toContainText("Contact, Case, and Task");
  await expect(salesforceV1Scope).toContainText("Student support case lifecycle");
  await expect(salesforceV1Scope).toContainText("Lead, Opportunity, Campaign");
  await expect(salesforceV1Scope).toContainText("REQ-628:target-validation");
  await expect(page.getByRole("region", { name: /REQ-376 TypeScript React frontend evidence/i })).toBeVisible();
  await expect(page.getByText(/The web frontend declares react and react-dom dependencies/i)).toBeVisible();
  await expect(page.getByText(/strict TypeScript settings/i)).toBeVisible();
  await expect(page.getByText(/REQ-376:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-393 TypeScript evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-393:strict-typescript-source/i)).toBeVisible();
  await expect(page.getByText(/REQ-393:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-394 Vite or Next\.js evidence/i })).toBeVisible();
  await expect(page.getByText(/apps\/web\/package\.json declares vite/i)).toBeVisible();
  await expect(page.getByText(/apps\/web\/vite\.config\.ts enables the React plugin/i)).toBeVisible();
  await expect(page.getByText(/REQ-394:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-395 shadcn\/ui evidence/i })).toBeVisible();
  await expect(page.getByText(/apps\/web\/components\.json declares the shadcn\/ui registry configuration/i)).toBeVisible();
  await expect(page.getByText(/apps\/web\/src\/components\/ui exports shadcn-style primitives/i)).toBeVisible();
  await expect(page.getByText(/REQ-395:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-396 Radix Primitives evidence/i })).toBeVisible();
  await expect(page.getByText(/apps\/web\/src\/components\/ui exports Dialog/i)).toBeVisible();
  await expect(page.getByText(/Shared DropdownMenu and Tabs exports wrap Radix primitives/i)).toBeVisible();
  await expect(page.getByText(/REQ-396:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-397 Tailwind CSS evidence/i })).toBeVisible();
  await expect(page.getByText(/pkg\/PostCSS/i)).toBeVisible();
  await expect(page.getByText(/css import/i)).toBeVisible();
  await expect(page.getByText(/REQ-397:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-398 TanStack Query evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-398:tanstack-query-dependency/i)).toBeVisible();
  await expect(page.getByText(/REQ-398:query-client-provider/i)).toBeVisible();
  await expect(page.getByText(/REQ-398:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-399 TanStack Table evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-399:tanstack-table-dependency/i)).toBeVisible();
  await expect(page.getByText(/REQ-399:workflow-table-model/i)).toBeVisible();
  await expect(page.getByText(/REQ-399:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-400 React Hook Form evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-400:react-hook-form-dependency/i)).toBeVisible();
  await expect(page.getByText(/REQ-400:support-intake-form-state/i)).toBeVisible();
  await expect(page.getByText(/REQ-400:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-401 Zod evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-401:zod-dependency/i)).toBeVisible();
  await expect(page.getByText(/REQ-401:runtime-schema-parse/i)).toBeVisible();
  await expect(page.getByText(/REQ-401:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-402 Playwright evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-402:playwright-dependency/i)).toBeVisible();
  await expect(page.getByText(/REQ-402:playwright-config/i)).toBeVisible();
  await expect(page.getByText(/REQ-402:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-404 Vitest evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-404:vitest-dependency/i)).toBeVisible();
  await expect(page.getByText(/REQ-404:vitest-config/i)).toBeVisible();
  await expect(page.getByText(/REQ-404:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-406 Python evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-406:python-runtime/i)).toBeVisible();
  await expect(page.getByText(/REQ-406:python-requirements/i)).toBeVisible();
  await expect(page.getByText(/REQ-406:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-407 Django evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-407:django-dependency/i)).toBeVisible();
  await expect(page.getByText(/REQ-407:django-project-configuration/i)).toBeVisible();
  await expect(page.getByText(/REQ-407:django-application-boundary/i)).toBeVisible();
  await expect(page.getByText(/REQ-407:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-560 python manage.py test evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-560:root-django-test-entrypoint/i)).toBeVisible();
  await expect(page.getByText(/REQ-560:service-django-test-entrypoint/i)).toBeVisible();
  await expect(page.getByText(/REQ-560:target-validation/i)).toBeVisible();
  const backendLintEvidence = page.getByRole("region", { name: /REQ-573 backend lint evidence/i });
  await expect(backendLintEvidence).toBeVisible();
  await expect(backendLintEvidence).toContainText("REQ-573:ruff-backend-lint-dependency");
  await expect(backendLintEvidence).toContainText("REQ-573:ruff-backend-lint-configuration");
  await expect(backendLintEvidence).toContainText("REQ-573:backend-lint-passes");
  await expect(backendLintEvidence).toContainText("REQ-573:target-validation");
  const backendTypecheckEvidence = page.getByRole("region", { name: /REQ-574 backend typecheck evidence/i });
  await expect(backendTypecheckEvidence).toBeVisible();
  await expect(backendTypecheckEvidence).toContainText("REQ-574:mypy-backend-typecheck-dependency");
  await expect(backendTypecheckEvidence).toContainText("REQ-574:mypy-backend-typecheck-configuration");
  await expect(backendTypecheckEvidence).toContainText("REQ-574:backend-typecheck-passes");
  await expect(backendTypecheckEvidence).toContainText("REQ-574:target-validation");
  const backendIntegrationEvidence = page.getByRole("region", { name: /REQ-576 backend integration test evidence/i });
  await expect(backendIntegrationEvidence).toBeVisible();
  await expect(backendIntegrationEvidence).toContainText("REQ-576:backend-integration-test-runner");
  await expect(backendIntegrationEvidence).toContainText("REQ-576:backend-integration-tests-pass");
  await expect(backendIntegrationEvidence).toContainText("REQ-576:target-validation");
  const apiContractEvidence = page.getByRole("region", { name: /REQ-577 API contract test evidence/i });
  await expect(apiContractEvidence).toBeVisible();
  await expect(apiContractEvidence).toContainText("REQ-577:api-contract-test-runner");
  await expect(apiContractEvidence).toContainText("REQ-577:api-contract-tests-pass");
  await expect(apiContractEvidence).toContainText("REQ-577:target-validation");
  const eventContractEvidence = page.getByRole("region", { name: /REQ-578 event contract test evidence/i });
  await expect(eventContractEvidence).toBeVisible();
  await expect(eventContractEvidence).toContainText("REQ-578:event-contract-test-runner");
  await expect(eventContractEvidence).toContainText("REQ-578:event-contract-tests-pass");
  await expect(eventContractEvidence).toContainText("REQ-578:target-validation");
  const databaseMigrationTestEvidence = page.getByRole("region", { name: /REQ-579 database migration test evidence/i });
  await expect(databaseMigrationTestEvidence).toBeVisible();
  await expect(databaseMigrationTestEvidence).toContainText("REQ-579:database-migration-test-runner");
  await expect(databaseMigrationTestEvidence).toContainText("REQ-579:database-migration-test-passes");
  await expect(databaseMigrationTestEvidence).toContainText("REQ-579:target-validation");
  await expect(page.getByRole("region", { name: /REQ-562 mypy evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-562:mypy-dependency/i)).toBeVisible();
  await expect(page.getByText(/REQ-562:mypy-configuration/i)).toBeVisible();
  await expect(page.getByText(/REQ-562:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-563 pytest evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-563:pytest-dependency/i)).toBeVisible();
  await expect(page.getByText(/REQ-563:pytest-configuration/i)).toBeVisible();
  await expect(page.getByText(/REQ-563:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-377 Python Django backend evidence/i })).toBeVisible();
  await expect(page.getByText(/The core API service lives under services\/api/i)).toBeVisible();
  await expect(page.getByText(/services\/api\/night_owl_api\/settings.py configures the Django project/i)).toBeVisible();
  await expect(page.getByText(/services\/api\/requirements.txt declares djangorestframework/i)).toBeVisible();
  await expect(page.getByText(/REQ-377:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-378 PostgreSQL transactional data evidence/i })).toBeVisible();
  await expect(page.getByText(/defaults the Django default database engine to django\.db\.backends\.postgresql/i)).toBeVisible();
  await expect(page.getByText(/provisions a local postgres service/i)).toBeVisible();
  await expect(page.getByText(/Non-PostgreSQL engines require an explicit NIGHT_OWL_DATABASE_ENGINE override/i)).toBeVisible();
  await expect(page.getByText(/REQ-378:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-410 PostgreSQL Aurora PostgreSQL evidence/i })).toBeVisible();
  await expect(page.getByText(/supports PostgreSQL and Aurora PostgreSQL endpoints/i)).toBeVisible();
  await expect(page.getByText(/engine aurora-postgresql/i)).toBeVisible();
  await expect(page.getByText(/POSTGRES_SSLMODE/i)).toBeVisible();
  await expect(page.getByText(/REQ-410:target-validation/i)).toBeVisible();
  const redisElastiCacheEvidence = page.getByRole("region", { name: /REQ-411 Redis ElastiCache evidence/i });
  await expect(redisElastiCacheEvidence).toBeVisible();
  await expect(redisElastiCacheEvidence.getByText(/django\.core\.cache\.backends\.redis\.RedisCache/i)).toBeVisible();
  await expect(redisElastiCacheEvidence.getByText(/aws_elasticache_replication_group\.redis/i)).toBeVisible();
  await expect(redisElastiCacheEvidence.getByText(/REDIS_CACHE_URL environment/i)).toBeVisible();
  await expect(redisElastiCacheEvidence.getByText(/REQ-411:target-validation/i)).toBeVisible();
  const s3ObjectStorageEvidence = page.getByRole("region", { name: /REQ-413 S3-compatible object storage evidence/i });
  await expect(s3ObjectStorageEvidence).toBeVisible();
  await expect(s3ObjectStorageEvidence.getByText(/storage_provider, S3 bucket, object key/i)).toBeVisible();
  await expect(s3ObjectStorageEvidence.getByText(/ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL/i)).toBeVisible();
  await expect(s3ObjectStorageEvidence.getByText(/REQ-413:target-validation/i)).toBeVisible();
  const eventBusEvidence = page.getByRole("region", { name: /REQ-414 SNS SQS event bus evidence/i });
  await expect(eventBusEvidence).toBeVisible();
  await expect(eventBusEvidence.getByText(/Amazon SNS-compatible topic/i)).toBeVisible();
  await expect(eventBusEvidence.getByText(/Amazon SQS-compatible queue/i)).toBeVisible();
  await expect(eventBusEvidence.getByText(/SQS visibility timeout and bounded receive attempts/i)).toBeVisible();
  await expect(eventBusEvidence.getByText(/Amazon SQS-compatible DLQ/i)).toBeVisible();
  await expect(eventBusEvidence.getByText(/REQ-608:target-validation/i)).toBeVisible();
  const openTelemetryEvidence = page.getByRole("region", { name: /REQ-415 OpenTelemetry evidence/i });
  await expect(openTelemetryEvidence).toBeVisible();
  await expect(openTelemetryEvidence.getByText(/OpenTelemetry Python instrumentation/i)).toBeVisible();
  await expect(openTelemetryEvidence.getByText(/OTEL_EXPORTER_OTLP_ENDPOINT/i)).toBeVisible();
  await expect(openTelemetryEvidence.getByText(/REQ-415:target-validation/i)).toBeVisible();
  const monitoringEvidence = page.getByRole("region", { name: /REQ-424 CloudWatch Prometheus observability evidence/i });
  await expect(monitoringEvidence).toBeVisible();
  await expect(monitoringEvidence).toContainText("CloudWatch logs");
  await expect(monitoringEvidence).toContainText("Prometheus metrics");
  await expect(monitoringEvidence).toContainText("REQ-424:target-validation");
  await expect(page.getByRole("region", { name: /REQ-379 AWS-compatible infrastructure evidence/i })).toBeVisible();
  await expect(page.getByText(/pins the hashicorp\/aws provider/i)).toBeVisible();
  await expect(page.getByText(/declares an ECS cluster for service orchestration/i)).toBeVisible();
  await expect(page.getByText(/declares an RDS PostgreSQL instance/i)).toBeVisible();
  await expect(page.getByText(/REQ-379:target-validation/i)).toBeVisible();
  const awsEvidence = page.getByRole("region", { name: /REQ-417 AWS evidence/i });
  await expect(awsEvidence).toBeVisible();
  await expect(awsEvidence.getByText(/AWS provider and region/i)).toBeVisible();
  await expect(awsEvidence.getByText(/ECS, ECR, RDS, ElastiCache, S3, SNS, SQS, and CloudWatch/i)).toBeVisible();
  await expect(awsEvidence.getByText(/REQ-417:target-validation/i)).toBeVisible();
  const dockerEvidence = page.getByRole("region", { name: /REQ-418 Docker evidence/i });
  await expect(dockerEvidence).toBeVisible();
  await expect(dockerEvidence).toContainText("Web Dockerfile");
  await expect(dockerEvidence).toContainText("API Dockerfile");
  await expect(dockerEvidence).toContainText("Compose stack");
  await expect(dockerEvidence).toContainText("REQ-418:target-validation");
  const dockerBuildEvidence = page.getByRole("region", { name: /REQ-580 Docker image build evidence/i });
  await expect(dockerBuildEvidence).toBeVisible();
  await expect(dockerBuildEvidence).toContainText("Web image build");
  await expect(dockerBuildEvidence).toContainText("API image build");
  await expect(dockerBuildEvidence).toContainText("Compose build targets");
  await expect(dockerBuildEvidence).toContainText("REQ-580:target-validation");
  const securityScanEvidence = page.getByRole("region", { name: /REQ-581 security scan evidence/i });
  await expect(securityScanEvidence).toBeVisible();
  await expect(securityScanEvidence).toContainText("Security scan command");
  await expect(securityScanEvidence).toContainText("Static security checks");
  await expect(securityScanEvidence).toContainText("CI security gate");
  await expect(securityScanEvidence).toContainText("REQ-581:target-validation");
  const wafEvidence = page.getByRole("region", { name: /REQ-425 WAF and rate limiting evidence/i });
  await expect(wafEvidence).toBeVisible();
  await expect(wafEvidence).toContainText("AWS WAF managed rules");
  await expect(wafEvidence).toContainText("Edge and API rate limiting");
  await expect(wafEvidence).toContainText("REQ-425:target-validation");
  const secretScanEvidence = page.getByRole("region", { name: /REQ-583 secret scan evidence/i });
  await expect(secretScanEvidence).toBeVisible();
  await expect(secretScanEvidence).toContainText("Secret pattern scan");
  await expect(secretScanEvidence).toContainText("Shared scan entrypoint");
  await expect(secretScanEvidence).toContainText("REQ-583:target-validation");
  const dependencyScanEvidence = page.getByRole("region", { name: /REQ-582 dependency vulnerability scan evidence/i });
  await expect(dependencyScanEvidence).toBeVisible();
  await expect(dependencyScanEvidence).toContainText("Dependency audit command");
  await expect(dependencyScanEvidence).toContainText("Patched dependency floor");
  await expect(dependencyScanEvidence).toContainText("REQ-582:target-validation");
  const infrastructurePlanEvidence = page.getByRole("region", {
    name: /REQ-584 infrastructure plan validation evidence/i
  });
  await expect(infrastructurePlanEvidence).toBeVisible();
  await expect(infrastructurePlanEvidence).toContainText("Terraform plan source");
  await expect(infrastructurePlanEvidence).toContainText("Plan variables");
  await expect(infrastructurePlanEvidence).toContainText("Plan validation evidence");
  await expect(infrastructurePlanEvidence).toContainText("REQ-584:target-validation");
  const kubernetesEksEvidence = page.getByRole("region", { name: /REQ-419 Kubernetes EKS evidence/i });
  await expect(kubernetesEksEvidence).toBeVisible();
  await expect(kubernetesEksEvidence).toContainText("EKS control plane");
  await expect(kubernetesEksEvidence).toContainText("Managed worker nodes");
  await expect(kubernetesEksEvidence).toContainText("EKS deployment bundle");
  await expect(kubernetesEksEvidence).toContainText("REQ-419:target-validation");
  const terraformEvidence = page.getByRole("region", { name: /REQ-420 Terraform evidence/i });
  await expect(terraformEvidence).toBeVisible();
  await expect(terraformEvidence).toContainText("Terraform configuration");
  await expect(terraformEvidence).toContainText("Variable-driven provisioning");
  await expect(terraformEvidence).toContainText("REQ-420:target-validation");
  const gitOpsEvidence = page.getByRole("region", { name: /REQ-421 Argo CD GitOps evidence/i });
  await expect(gitOpsEvidence).toBeVisible();
  await expect(gitOpsEvidence).toContainText("Argo CD project");
  await expect(gitOpsEvidence).toContainText("Argo CD application");
  await expect(gitOpsEvidence).toContainText("Automated sync policy");
  await expect(gitOpsEvidence).toContainText("REQ-421:target-validation");
  await expect(page.getByRole("region", { name: /REQ-382 infrastructure as code evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-382:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-383 CI\/CD automated validation evidence/i })).toBeVisible();
  await expect(page.getByText(/\.github\/workflows\/ci\.yml runs automated validation/i)).toBeVisible();
  await expect(page.getByText(/pnpm typecheck, pnpm lint, pnpm test, pnpm test:a11y, pnpm test:e2e, and pnpm build/i)).toBeVisible();
  await expect(page.getByText(/python manage.py check, python manage.py test, ruff check \., and mypy \./i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-391 accessibility testing in CI evidence/i })).toBeVisible();
  await expect(page.getByText(/The GitHub Actions web job runs pnpm test:a11y/i)).toBeVisible();
  await expect(page.getByText(/REQ-391:ci-accessibility-testing/i)).toBeVisible();
  await expect(page.getByText(/REQ-391:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-386 first release observability evidence/i })).toBeVisible();
  await expect(page.getByText(/The first release includes health checks, retained service logs, platform metrics, and distributed trace correlation/i)).toBeVisible();
  await expect(page.getByText(/services\/api\/api\/views.py returns \/api\/health\/ status with REQ-386 observability metadata/i)).toBeVisible();
  await expect(page.getByText(/CloudWatch log groups for api and web/i)).toBeVisible();
  await expect(page.getByText(/REQ-386:target-validation/i)).toBeVisible();
  const tenancyEvidence = page.getByRole("region", { name: /REQ-552 multi-institution tenancy evidence/i });
  await expect(tenancyEvidence).toBeVisible();
  await expect(tenancyEvidence).toContainText("Night Owl University");
  await expect(tenancyEvidence).toContainText("Riverbend Online College");
  await expect(tenancyEvidence).toContainText("Tenant-scoped authorization");
  await expect(tenancyEvidence).toContainText("REQ-552:target-validation");
  await expect(page.getByRole("region", { name: /REQ-031 human-supported role tools evidence/i })).toBeVisible();
  await expect(page.getByText(/mentor: mentor intervention planner/i)).toBeVisible();
  await expect(page.getByText(/evaluator: evaluator decision workbench/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-036 academic action audit evidence/i })).toBeVisible();
  await expect(page.getByText(/assessment submission and results/i)).toBeVisible();
  await expect(page.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, previous_state, new_state, reason - REQ-036:assessment-actions/i)).toBeVisible();
  await expect(page.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version - REQ-343:canonical-event-required-fields/i)).toBeVisible();
  await expect(page.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, schema_id, version_pattern, compatibility, definition_root - REQ-347:event-schema-versioning/i)).toBeVisible();
  await expect(page.getByText("Canonical event schema definitions", { exact: true })).toBeVisible();
  await expect(page.getByText(/REQ-385:event-schema-definitions/i)).toBeVisible();
  await expect(page.getByText(/REQ-565:event-schema-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-037 student journey observability evidence/i })).toBeVisible();
  await expect(page.getByText(/student-impacting journey monitors/i)).toBeVisible();
  await expect(page.getByText(/dashboard to next best action/i)).toBeVisible();
  await expect(page.getByText(/assessment submission to evaluator result/i)).toBeVisible();
  await expect(page.getByText(/support case to resolved learning access/i)).toBeVisible();
  await expect(page.getByText(/beyond server metrics/i)).toBeVisible();
  await expect(page.getByText(/learningcontentgateway v1/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-046 dashboard core student state performance evidence/i })).toBeVisible();
  await expect(page.getByText(/core dashboard state loads at 720 ms p95 against a 1000 ms budget/i)).toBeVisible();
  await expect(page.getByText("REQ-046:core-state", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-046:performance-budget", { exact: true })).toBeVisible();
  await expect(page.getByText(/cached course outline fallback - active/i)).toBeVisible();
  await expect(page.getByText(/course_resource_day, learning_activity_event/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /recent audit events/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /normalized analytics models/i })).toBeVisible();
  await switchAuthenticatedRole(page, "student", "/student");
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Platform Health$/ })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i }).getByRole("link", { name: /^Reporting Warehouse$/ })).toHaveCount(0);
  await expect(page.getByRole("region", { name: /REQ-515 full reporting warehouse evidence/i })).toHaveCount(0);
  await expect(page.getByRole("region", { name: /REQ-551 accreditation reporting exports/i })).toHaveCount(0);
  await expect(page.getByRole("region", { name: /REQ-548 assessment quality analytics/i })).toHaveCount(0);
  await expect(page.getByRole("region", { name: /REQ-538 data warehouse ingestion evidence/i })).toHaveCount(0);
});

test("admin audit logs expose a loading skeleton for REQ-451", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs");
  await page.goto("/admin/audit-logs?auditLogState=loading");
  await expect(page).toHaveURL(/\/admin\/audit-logs\?auditLogState=loading$/);

  const auditLogs = page.getByRole("region", { name: /REQ-208 admin audit logs/i });
  const dataTable = auditLogs.getByRole("region", { name: /REQ-446 data table/i });
  await expect(auditLogs.getByRole("region", { name: /REQ-447 filter bar/i })).toContainText("Audit records are loading.");
  await expect(dataTable.getByRole("status", { name: /audit records are loading/i })).toHaveAttribute("aria-busy", "true");
  await expect(dataTable.getByTestId("audit-loading-skeleton")).toBeVisible();
  await expect(dataTable.getByRole("table")).toHaveCount(0);
  const loadingSkeletonEvidence = auditLogs.getByRole("region", { name: /REQ-451 loading skeleton trace evidence/i });
  await expect(loadingSkeletonEvidence).toContainText("REQ-451:loading-skeleton");
  await expect(loadingSkeletonEvidence).toContainText("REQ-451:accessible-loading-state");
  await expect(loadingSkeletonEvidence).toContainText("REQ-451:target-validation");
  await expect(loadingSkeletonEvidence).toContainText("Target validation passed");
});

test("admin audit logs open record details in a dialog for REQ-452", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs");

  const auditLogs = page.getByRole("region", { name: /REQ-208 admin audit logs/i });
  await auditLogs.getByRole("button", { name: /view details/i }).first().click();

  const detailsDialog = page.getByRole("dialog", { name: /audit record details/i });
  await expect(detailsDialog).toBeVisible();
  await expect(detailsDialog).toContainText("Review the selected audit event without leaving the admin audit-log workflow.");
  await expect(detailsDialog).toContainText("Correlation ID");
  await expect(detailsDialog).toContainText("Previous state");
  await expect(detailsDialog).toContainText("New state");

  await detailsDialog.getByRole("button", { name: /close audit record details/i }).click();
  await expect(detailsDialog).toHaveCount(0);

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
  await detailsDialog.getByRole("button", { name: /close audit record details/i }).click();
  await expect(detailsDialog).toHaveCount(0);

  await auditLogs.getByRole("button", { name: /open sheet/i }).first().click();
  const workflowSheet = page.getByRole("dialog", { name: /audit workflow sheet/i });
  await expect(workflowSheet).toBeVisible();
  await expectTabFocusRemainsWithin(page, workflowSheet, workflowSheet.getByRole("button", { name: /close audit workflow sheet/i }));
  await workflowSheet.getByRole("button", { name: /close audit workflow sheet/i }).click();
  await expect(workflowSheet).toHaveCount(0);

  const focusTrapValidation = auditLogs.getByRole("region", { name: /REQ-589 focus-trap validation trace evidence/i });
  await expect(focusTrapValidation).toContainText("Target validation passed");
  await expect(focusTrapValidation).toContainText("REQ-589:dialog-focus-trap-validation");
  await expect(focusTrapValidation).toContainText("REQ-589:sheet-focus-trap-validation");
  await expect(focusTrapValidation).toContainText("REQ-589:target-validation");
});

test("student dashboard exposes REQ-590 status badge and alert contrast validation evidence", async ({ page }) => {
  await page.goto("/");

  const contrastValidation = page.getByRole("region", {
    name: /REQ-590 status badge and alert contrast validation trace evidence/i
  });
  await expect(contrastValidation).toContainText("Target validation passed");
  await expect(contrastValidation).toContainText("REQ-590:status-badge-contrast-validation");
  await expect(contrastValidation).toContainText("REQ-590:alert-contrast-validation");
  await expect(contrastValidation).toContainText("REQ-590:target-validation");
});

test("student dashboard exposes REQ-610 design system foundation evidence", async ({ page }) => {
  await page.goto("/");

  const designSystemFoundation = page.getByRole("region", {
    name: /REQ-610 design system foundation trace evidence/i
  });
  await expect(designSystemFoundation).toContainText("Design system foundation");
  await expect(designSystemFoundation).toContainText("Target validation passed");
  await expect(designSystemFoundation).toContainText("REQ-610:shared-token-source");
  await expect(designSystemFoundation).toContainText("REQ-610:css-variable-contract");
  await expect(designSystemFoundation).toContainText("REQ-610:component-foundation");
  await expect(designSystemFoundation).toContainText("REQ-610:target-validation");
});

test("forms validate REQ-591 error-message announcements", async ({ page }) => {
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

test("admin audit logs show a toast notification for REQ-456", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs");

  const auditLogs = page.getByRole("region", { name: /REQ-208 admin audit logs/i });
  const toastWorkflow = auditLogs.getByRole("region", { name: /REQ-456 toast$/i });
  await expect(toastWorkflow).toContainText("Audit toast notification");
  await toastWorkflow.getByRole("button", { name: /show audit toast/i }).click();

  const toast = page.getByRole("status", { name: /audit view saved/i });
  await expect(toast).toBeVisible();
  await expect(toast).toContainText("Toast confirms the audit-log view was saved without leaving the admin workspace.");
  await expect(toast).toHaveAttribute("aria-live", "polite");
  await expect(toast).toHaveAttribute("aria-atomic", "true");

  await toast.getByRole("button", { name: /dismiss notification/i }).click();
  await expect(toast).toHaveCount(0);

  const toastEvidence = auditLogs.getByRole("region", { name: /REQ-456 toast trace evidence/i });
  await expect(toastEvidence).toContainText("REQ-456:toast");
  await expect(toastEvidence).toContainText("REQ-456:accessible-toast");
  await expect(toastEvidence).toContainText("REQ-456:target-validation");
  await expect(toastEvidence).toContainText("Target validation passed");
});

test("admin audit logs expose form controls for REQ-457", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs");

  const auditLogs = page.getByRole("region", { name: /REQ-208 admin audit logs/i });
  const formControls = auditLogs.getByRole("region", { name: /REQ-457 form controls$/i });
  await expect(formControls).toContainText("Audit form controls");
  await expect(formControls.getByRole("textbox", { name: /audit comment/i })).toHaveAttribute("aria-invalid", "true");
  await expect(formControls.getByRole("alert")).toContainText("Audit comment is required.");
  await expect(formControls.getByRole("combobox", { name: /audit reason/i })).toHaveValue("policy-exception");
  await expect(formControls.getByRole("checkbox", { name: /evidence verified/i })).toBeChecked();
  await expect(formControls.getByRole("radio", { name: /approve/i })).toBeChecked();

  await formControls.getByRole("textbox", { name: /audit comment/i }).fill("Reviewed policy exception and evidence source.");
  await expect(formControls.getByRole("textbox", { name: /audit comment/i })).toHaveAttribute("aria-invalid", "false");

  const formControlEvidence = auditLogs.getByRole("region", { name: /REQ-457 form controls trace evidence/i });
  await expect(formControlEvidence).toContainText("REQ-457:form-controls");
  await expect(formControlEvidence).toContainText("REQ-457:accessible-form-control-semantics");
  await expect(formControlEvidence).toContainText("REQ-457:target-validation");
  await expect(formControlEvidence).toContainText("Target validation passed");
});

test("admin can see manual academic review for exceptional competency changes", async ({ page }) => {
  await page.goto("/");

  await switchAuthenticatedRole(page, "admin");
  const reviewPanel = page.getByRole("region", { name: /REQ-063 manual academic review for exceptional competency changes/i });

  await expect(reviewPanel).toBeVisible();
  await expect(reviewPanel).toContainText("Manual academic review");
  await expect(reviewPanel).toContainText("ACR-2048 - Avery Johnson");
  await expect(reviewPanel).toContainText("Apply least privilege");
  await expect(reviewPanel).toContainText("Not Started to Waived");
  await expect(reviewPanel).toContainText("academic-operations:Noah");
  await expect(reviewPanel.getByRole("button", { name: /approve review/i }).first()).toBeVisible();
  await expect(reviewPanel.getByRole("button", { name: /deny review/i }).first()).toBeVisible();
  await expect(reviewPanel.getByRole("button", { name: /escalate review/i }).first()).toBeVisible();
  await expect(reviewPanel.getByText("REQ-063:manual-review-queue", { exact: true }).first()).toBeVisible();
  await expect(reviewPanel.getByText("REQ-063:exceptional-change-review", { exact: true }).first()).toBeVisible();
});

test("human-supported roles expose role-specific tools", async ({ page }) => {
  await page.goto("/");

  await switchAuthenticatedRole(page, "mentor");
  await expect(page.getByRole("region", { name: /REQ-031 role-specific human support tools/i })).toBeVisible();
  await expect(page.getByText(/mentor intervention planner/i)).toBeVisible();
  await expect(page.getByText(/sort risk roster/i)).toBeVisible();
  const riskPriority = page.getByRole("region", { name: /REQ-198 mentor risk signal prioritization/i });
  await expect(riskPriority).toBeVisible();
  await expect(riskPriority).toContainText("Priority 1");
  await expect(riskPriority).toContainText("Taylor Kim");
  await expect(riskPriority).toContainText("Inactive learner with intervention due today");
  await expect(page.getByText("REQ-198:risk-signal-prioritization", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-198:risk-signal-transparency", { exact: true })).toBeVisible();
  const predictiveRisk = page.getByRole("region", { name: /REQ-512 predictive risk scoring/i });
  await expect(predictiveRisk).toBeVisible();
  await expect(predictiveRisk).toContainText("mentor-risk-v1");
  await expect(predictiveRisk).toContainText("Target validation passed");
  await expect(predictiveRisk).toContainText("Critical risk - High confidence");
  await expect(predictiveRisk).toContainText("28 pts");
  await expect(predictiveRisk.getByText("REQ-512:predictive-risk-scoring", { exact: true }).first()).toBeVisible();
  await expect(predictiveRisk.getByText("REQ-512:target-validation", { exact: true })).toBeVisible();
  const advancedRisk = page.getByRole("region", { name: /REQ-546 advanced risk modeling/i });
  await expect(advancedRisk).toBeVisible();
  await expect(advancedRisk).toContainText("mentor-risk-v2-advanced");
  await expect(advancedRisk).toContainText("Target validation passed");
  await expect(advancedRisk).toContainText("Forecast 100 from 96; trend +16");
  await expect(advancedRisk).toContainText("24 pt lift");
  await expect(advancedRisk.getByText("REQ-546:advanced-risk-modeling", { exact: true }).first()).toBeVisible();
  await expect(advancedRisk.getByText("REQ-546:model-governance", { exact: true })).toBeVisible();
  await expect(advancedRisk.getByText("REQ-546:target-validation", { exact: true })).toBeVisible();

  await switchAuthenticatedRole(page, "evaluator");
  await expect(page.getByText(/evaluator decision workbench/i)).toBeVisible();
  await expect(page.getByText(/open review/i).first()).toBeVisible();

  await switchAuthenticatedRole(page, "support");
  await expect(page.getByText(/support case command center/i)).toBeVisible();
  await expect(page.getByText("Search knowledge", { exact: true })).toBeVisible();
});

test("student dashboard exposes loading empty error and degraded analytics states", async ({ page }) => {
  await page.goto("/?dashboardState=loading");
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByText(/wait for your dashboard to finish loading/i)).toBeVisible();
  await expect(page.getByRole("status", { name: /loading student dashboard/i })).toBeVisible();

  await page.goto("/?dashboardState=empty");
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByText(/review your degree plan/i)).toBeVisible();
  await expect(page.getByRole("status", { name: /no active courses yet/i })).toBeVisible();

  await page.goto("/?dashboardState=error");
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByText(/retry the dashboard, then contact support if it still fails/i)).toBeVisible();
  await expect(page.getByRole("alert", { name: /dashboard could not load/i })).toBeVisible();

  await page.goto("/?dashboardState=degraded");
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByText(/submit performance assessment/i)).toBeVisible();
  await expect(page.getByRole("status", { name: /analytics degraded/i })).toBeVisible();
  await expect(page.getByRole("status", { name: /analytics recommendations unavailable/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /upload artifacts/i })).toBeEnabled();
});

test("dashboard remains usable when analytics recommendations are unavailable", async ({ page }) => {
  await page.goto("/student?analyticsRecommendations=unavailable");
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByText(/submit performance assessment/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /upload artifacts/i })).toBeEnabled();
  await expect(page.getByRole("button", { name: /open workspace/i })).toBeEnabled();
  await expect(page.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-040 current term course summary/i })).toBeVisible();
  await expect(page.getByRole("status", { name: /analytics recommendations unavailable/i })).toBeVisible();
  await expect(page.getByText(/core dashboard actions remain available from local student state/i)).toBeVisible();
  await expect(page.getByText("REQ-047:analytics-recommendations-isolated", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-047:dashboard-usable-fallback", { exact: true })).toBeVisible();
});

test("course workspace remains usable when adaptive analytics are unavailable", async ({ page }) => {
  await page.goto("/student/courses/linux-foundations?courseAnalytics=unavailable");
  await expect(page.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-493 course workspace/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-519 competency-mapped learning path/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /launch courseware content for linux foundations/i })).toBeVisible();
  await expect(page.getByRole("status", { name: /course workspace analytics unavailable/i })).toBeVisible();
  await expect(page.getByText(/course content, launch, assessment, submission, instructor support, and the core learning path remain available/i)).toBeVisible();
  await expect(page.getByText("REQ-594:course-workspace-analytics-isolated", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-594:target-validation", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-549 adaptive learning path generation/i })).toHaveCount(0);
});

test("navigation uses paths and exposes admin role management", async ({ page }) => {
  await page.goto("/");
  await switchAuthenticatedRole(page, "admin");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { level: 1, name: /role assignments/i })).toBeVisible();
  await page.getByRole("link", { name: /curriculum content/i }).click();
  await expect(page).toHaveURL(/\/admin\/curriculum-content$/);
  await expect(page.getByRole("region", { name: /REQ-159 curriculum and content admin/i })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /feature flags/i })).toHaveCount(0);
  await page.getByRole("link", { name: /feature flags/i }).click();
  await expect(page.getByRole("heading", { level: 2, name: /feature flags/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-536 feature flags by program and cohort/i })).toBeVisible();
  await expect(page.getByText(/cloud-current-term-2026/i)).toBeVisible();
  await expect(page.getByText(/40% by sticky user/i)).toBeVisible();
  await expect(page.getByText(/Bucket 26; program match yes; cohort match yes/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-536 program and cohort rollout evaluation evidence/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-536 program cohort feature flag trace evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-536:target-validation/i)).toBeVisible();
  await expect(page.getByText(/REQ-390:target-validation/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-426 feature-flag platform evidence/i })).toBeVisible();
  await expect(page.getByText(/REQ-536 target validation passed/i)).toBeVisible();
  await expect(page.getByText(/REQ-426:feature-flag-platform/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-426 feature-flag platform evidence/i }).getByText(/REQ-426:feature-flag-audit/i)).toBeVisible();
});

test("student dashboard exposes accessible component defaults for REQ-427", async ({ page }) => {
  await page.goto("/");

  const componentDefaults = page.getByRole("region", { name: /REQ-427 accessible component defaults trace evidence/i });
  await expect(componentDefaults).toBeVisible();
  await expect(componentDefaults).toContainText("Target validation passed");
  await expect(componentDefaults).toContainText("REQ-427:button-defaults");
  await expect(componentDefaults).toContainText("REQ-427:alert-defaults");
  await expect(componentDefaults).toContainText("REQ-427:progress-defaults");
  await expect(componentDefaults).toContainText("REQ-427:primitive-defaults");
  await expect(componentDefaults).toContainText("REQ-427:target-validation");
});

test("student assessment center supports tabs for REQ-454", async ({ page }) => {
  await page.goto("/student/assessments");

  const centerTraceEvidence = page.getByRole("region", { name: /REQ-495 assessment center trace evidence/i });
  await expect(centerTraceEvidence).toContainText("Target validation");
  await expect(centerTraceEvidence).toContainText("REQ-454:assessment-queue-tabs");
  await expect(centerTraceEvidence).toContainText("REQ-454:accessible-tabs");
  await expect(centerTraceEvidence).toContainText("REQ-454:target-validation");

  const assessmentQueues = page.getByRole("tablist", { name: /assessment queues/i });
  await expect(assessmentQueues).toBeVisible();
  await expect(assessmentQueues.getByRole("tab", { name: /ready/i })).toHaveAttribute("aria-selected", "true");

  await assessmentQueues.getByRole("tab", { name: /submitted/i }).click();
  await expect(assessmentQueues.getByRole("tab", { name: /submitted/i })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toContainText("Ready for Evaluation");

  await assessmentQueues.getByRole("tab", { name: /issues/i }).click();
  await expect(assessmentQueues.getByRole("tab", { name: /issues/i })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toContainText("One rubric revision needs review");
});

test("student dashboard exposes component states for REQ-430", async ({ page }) => {
  await page.goto("/");

  const componentStates = page.getByRole("region", { name: /REQ-430 component state trace evidence/i });
  await expect(componentStates).toBeVisible();
  await expect(componentStates).toContainText("Target validation passed");
  await expect(componentStates).toContainText("REQ-430:loading-state");
  await expect(componentStates).toContainText("REQ-430:empty-state");
  await expect(componentStates).toContainText("REQ-430:error-state");
  await expect(componentStates).toContainText("REQ-430:success-state");
  await expect(componentStates).toContainText("REQ-430:target-validation");
});

test("student dashboard exposes non-color component communication for REQ-432", async ({ page }) => {
  await page.goto("/");

  const componentNonColor = page.getByRole("region", {
    includeHidden: true,
    name: /REQ-432 non-color component communication trace evidence/i
  });
  await expect(componentNonColor).toContainText("REQ-432 target validation passed");
  await expect(componentNonColor).toContainText("REQ-432:badge-non-color-cues");
  await expect(componentNonColor).toContainText("REQ-432:alert-non-color-cues");
  await expect(componentNonColor).toContainText("REQ-432:status-state-non-color-cues");
  await expect(componentNonColor).toContainText("REQ-432:progress-non-color-cues");
  await expect(componentNonColor).toContainText("REQ-432:target-validation");
});

test("student dashboard exposes dark mode deferral for REQ-433", async ({ page }) => {
  await page.goto("/");

  const componentDarkMode = page.getByRole("region", {
    includeHidden: true,
    name: /REQ-433 dark mode deferral trace evidence/i
  });
  await expect(componentDarkMode).toContainText("REQ-433 target validation passed");
  await expect(componentDarkMode).toContainText("REQ-433:dark-mode-deferred");
  await expect(componentDarkMode).toContainText("REQ-433:no-theme-toggle");
  await expect(componentDarkMode).toContainText("REQ-433:target-validation");
});
