import { expect, test } from "@playwright/test";

test("student can reach course and assessment actions from the shell", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /active courses/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /upload artifacts/i })).toBeVisible();
  await expect(page.getByRole("button", { name: "Schedule", exact: true })).toBeVisible();
  await expect(page.getByText(/online student in a competency-based degree program/i)).toBeVisible();
  await expect(page.getByText("3/20 CUs", { exact: true })).toBeVisible();
  await expect(page.getByText("15% complete", { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/remaining requirements for an online competency-based degree program/i)).toBeVisible();
  await expect(page.getByText("Contributes 20% of program completion (4 of 20 CUs)").first()).toBeVisible();
  const courseVisibility = page.getByRole("region", { name: /REQ-051 course visibility summary/i });
  await expect(courseVisibility).toBeVisible();
  await expect(courseVisibility).toContainText("Cloud Architecture");
  await expect(courseVisibility).toContainText("Cloud Foundations");
  await expect(courseVisibility).toContainText("Current term");
  await expect(courseVisibility).toContainText("Ready for Assessment");
  await expect(courseVisibility).toContainText("Submitted");
  await expect(courseVisibility).toContainText("REQ-051:prerequisites");
  await expect(courseVisibility).toContainText("REQ-051:term-assignments");
  await expect(courseVisibility).toContainText("REQ-051:course-assessment-status");
  const coreStatePerformance = page.getByRole("region", { name: /REQ-046 dashboard core student state performance/i });
  await expect(coreStatePerformance).toBeVisible();
  await expect(coreStatePerformance.getByText(/within budget/i)).toBeVisible();
  await expect(coreStatePerformance.getByText(/720 ms p95 \/ 1000 ms budget/i)).toBeVisible();
  await expect(coreStatePerformance.getByText("REQ-046:core-state", { exact: true })).toBeVisible();
  await expect(coreStatePerformance.getByText("REQ-046:performance-budget", { exact: true })).toBeVisible();
  const termSummary = page.getByRole("region", { name: /REQ-040 current term course summary/i });
  await expect(termSummary).toBeVisible();
  await expect(termSummary.getByText("Term start date", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("June 1, 2026", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("Term end date", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("November 30, 2026", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("Completed courses", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("21", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("Active courses", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("3", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("Remaining courses", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("9", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("REQ-040:term-dates", { exact: true })).toBeVisible();
  await expect(termSummary.getByText("REQ-040:course-status-counts", { exact: true })).toBeVisible();
  const urgentBlockers = page.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i });
  await expect(urgentBlockers).toBeVisible();
  await expect(urgentBlockers).toContainText("Priority 1 - Academic blocker");
  await expect(urgentBlockers).toContainText("Prerequisite evidence required");
  await expect(urgentBlockers).toContainText("Priority 2 - Operational blocker");
  await expect(urgentBlockers).toContainText("Assessment access case blocks submission");
  await expect(urgentBlockers).toContainText("REQ-044:blockers-above-lower-priority");
  await expect(urgentBlockers).toContainText("REQ-044:academic-operational-blockers");
  const resumeActivity = page.getByRole("region", { name: /REQ-070 continue from last activity/i });
  await expect(resumeActivity).toBeVisible();
  await expect(resumeActivity).toContainText("Linux Foundations");
  await expect(resumeActivity).toContainText("Users, permissions, and services");
  await expect(resumeActivity).toContainText("Command-line practice set");
  await expect(resumeActivity).toContainText("July 2, 2026 at 8:42 PM ET");
  await expect(resumeActivity.getByText("REQ-070:last-activity-context", { exact: true })).toBeVisible();
  await expect(resumeActivity.getByText("REQ-070:resume-action", { exact: true })).toBeVisible();
  await resumeActivity.getByRole("button", { name: /continue last activity/i }).click();
  await expect(page).toHaveURL(/\/student\/courses\/linux-foundations$/);
  await expect(page.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /Learning content and assessment requirements/i }).getByText("Command-line practice set", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /back to dashboard/i }).click();
  await expect(page).toHaveURL(/\/student$/);
  const learningRecommendations = page.getByRole("region", { name: /REQ-071 recommended learning units/i });
  await learningRecommendations.scrollIntoViewIfNeeded();
  await expect(learningRecommendations).toBeVisible();
  await expect(learningRecommendations).toContainText("Recommended learning units");
  await expect(learningRecommendations).toContainText("Service configuration lab");
  await expect(learningRecommendations).toContainText("Configure services is ready but still needs lab evidence");
  await expect(learningRecommendations).toContainText("58% course readiness with assessment eligibility");
  await expect(learningRecommendations).toContainText("Architecture assessment rubric");
  await expect(learningRecommendations).toContainText("91% course readiness with submitted performance assessment evidence");
  await expect(learningRecommendations).toContainText("Identity and access control guide");
  await expect(learningRecommendations.getByText("REQ-071:competency-gap-recommendations", { exact: true })).toBeVisible();
  await expect(learningRecommendations.getByText("REQ-071:assessment-readiness-recommendations", { exact: true })).toBeVisible();
  await expect(learningRecommendations.getByText("REQ-071:learning-unit-actions", { exact: true })).toBeVisible();
  await learningRecommendations.getByRole("button", { name: /open linux unit/i }).click();
  await expect(page).toHaveURL(/\/student\/courses\/linux-foundations$/);
  await expect(page.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeVisible();
  await page.getByRole("button", { name: /back to dashboard/i }).click();
  await expect(page).toHaveURL(/\/student$/);
  const searchDiscovery = page.getByRole("region", { name: /REQ-186 search and resource discovery/i });
  await searchDiscovery.scrollIntoViewIfNeeded();
  await expect(searchDiscovery).toBeVisible();
  await expect(searchDiscovery).toContainText("Search and resource discovery");
  await expect(searchDiscovery).toContainText("Architecture assessment rubric");
  await expect(searchDiscovery.getByText("REQ-186:unified-resource-search", { exact: true })).toBeVisible();
  await expect(searchDiscovery.getByText("REQ-186:resource-discovery-context", { exact: true })).toBeVisible();
  await expect(searchDiscovery.getByText("REQ-187:authorized-course-search", { exact: true })).toBeVisible();
  await expect(searchDiscovery.getByText("REQ-187:cross-catalog-search", { exact: true })).toBeVisible();
  await expect(searchDiscovery.getByText("REQ-188:role-scoped-search-results", { exact: true })).toBeVisible();
  await expect(searchDiscovery.getByText("REQ-188:staff-only-result-shielding", { exact: true })).toBeVisible();
  await expect(searchDiscovery.getByText("REQ-190:approved-content-index", { exact: true })).toBeVisible();
  await expect(searchDiscovery.getByText("REQ-190:draft-content-shielding", { exact: true })).toBeVisible();
  await expect(searchDiscovery).toContainText("REQ-192:failed-search-telemetry");
  await expect(searchDiscovery).toContainText("REQ-192:content-gap-detection");
  await searchDiscovery.getByRole("searchbox", { name: /search resources/i }).fill("D281");
  await expect(searchDiscovery).toContainText("Linux Foundations");
  await expect(searchDiscovery).toContainText("Authorized course");
  await expect(searchDiscovery.getByRole("status", { name: /search telemetry status/i })).toContainText("Successful search");
  await searchDiscovery.getByRole("searchbox", { name: /search resources/i }).fill("technical");
  await expect(searchDiscovery).toContainText("Technical support");
  await expect(searchDiscovery).toContainText("Login, lab, browser, and courseware issues");
  await searchDiscovery.getByRole("searchbox", { name: /search resources/i }).fill("connectivity");
  await expect(searchDiscovery).toContainText("Linux lab connectivity checklist");
  await expect(searchDiscovery).toContainText("Support article");
  await searchDiscovery.getByRole("searchbox", { name: /search resources/i }).fill("assessment escalation runbook");
  await expect(searchDiscovery).not.toContainText("Assessment escalation runbook");
  await expect(searchDiscovery).not.toContainText("Internal runbook");
  await expect(searchDiscovery.getByRole("status", { name: /no resource search results/i })).toBeVisible();
  await expect(searchDiscovery.getByRole("status", { name: /search telemetry status/i })).toContainText("Failed search");
  await searchDiscovery.getByRole("searchbox", { name: /search resources/i }).fill("draft kubernetes hardening guide");
  await expect(searchDiscovery).not.toContainText("Draft Kubernetes hardening guide");
  await expect(searchDiscovery).not.toContainText("Pending review");
  await expect(searchDiscovery.getByRole("status", { name: /no resource search results/i })).toBeVisible();
  await expect(searchDiscovery.getByRole("status", { name: /search telemetry status/i })).toContainText("Content gap detected");
  await searchDiscovery.getByRole("searchbox", { name: /search resources/i }).fill("unmatched topic");
  await expect(searchDiscovery.getByRole("status", { name: /no resource search results/i })).toBeVisible();
  await expect(searchDiscovery.getByRole("status", { name: /search telemetry status/i })).toContainText("No approved catalog");
  await expect(searchDiscovery.getByText("REQ-186:no-match-guidance", { exact: true })).toBeVisible();
  const upcomingItems = page.getByRole("region", { name: /REQ-043 upcoming student appointments and tasks/i });
  await upcomingItems.scrollIntoViewIfNeeded();
  await expect(upcomingItems).toBeVisible();
  await expect(upcomingItems).toContainText("Linux Foundations objective assessment");
  await expect(upcomingItems).toContainText("July 5, 2026 at 10:00 AM ET");
  await expect(upcomingItems).toContainText("Weekly progress call with Morgan Lee");
  await expect(upcomingItems).toContainText("July 6, 2026 at 2:30 PM ET");
  await expect(upcomingItems).toContainText("Upload assessment access screenshot");
  await expect(upcomingItems).toContainText("Due July 3, 2026");
  await expect(upcomingItems).toContainText("REQ-043:assessment-appointments");
  await expect(upcomingItems).toContainText("REQ-043:mentor-meetings");
  await expect(upcomingItems).toContainText("REQ-043:support-tasks");
  await expect(
    urgentBlockers.evaluate((blockerNode) => {
      const upcomingNode = document.querySelector("[aria-label='REQ-043 upcoming student appointments and tasks']");
      return Boolean(upcomingNode && blockerNode.compareDocumentPosition(upcomingNode) & Node.DOCUMENT_POSITION_FOLLOWING);
    })
  ).resolves.toBe(true);
  await expect(page.getByRole("heading", { name: /self-paced acceleration/i })).toBeVisible();
  await expect(page.getByText(/students who already know the material can prove readiness/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /competency-based progression/i })).toBeVisible();
  await expect(page.getByText(/progress updates when mastery is demonstrated through assessment evidence/i)).toBeVisible();
  await expect(page.getByText(/no term-end wait required/i)).toBeVisible();
  await expect(page.getByText(/demonstrated mastery unlocks the next course milestone/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /competency-first progress/i })).toBeVisible();
  await expect(page.getByText(/not content clicks, page views, seat time, or raw grades alone/i)).toBeVisible();
  await expect(page.getByText(/only evaluator-accepted competency evidence can complete progress milestones/i)).toBeVisible();
  await expect(page.getByText(/courseware opens and resource views show engagement only/i)).toBeVisible();
  await expect(page.getByText(/scores must map to demonstrated competency evidence before progress advances/i)).toBeVisible();
  const competencyGraph = page.getByRole("region", { exact: true, name: "REQ-057 competency graph" });
  await expect(competencyGraph).toBeVisible();
  await expect(competencyGraph).toContainText("Network security foundations");
  await expect(competencyGraph).toContainText("Apply least privilege");
  await expect(competencyGraph).toContainText("Linux Foundations prerequisite evidence must be demonstrated first");
  const plainLanguageProgress = competencyGraph.getByRole("region", { name: /REQ-065 plain-language competency progress/i });
  await expect(plainLanguageProgress).toBeVisible();
  await expect(plainLanguageProgress).toContainText("Competency progress in plain language");
  await expect(plainLanguageProgress).toContainText("You have shown mastery for this competency");
  await expect(plainLanguageProgress).toContainText("Your evidence has been submitted and is waiting for evaluator feedback");
  await expect(plainLanguageProgress).toContainText("You cannot move this competency forward yet because prerequisite evidence is still missing");
  await expect(plainLanguageProgress).toContainText("REQ-065:plain-language-progress");
  await expect(plainLanguageProgress).toContainText("REQ-065:competency-next-step");
  const competencyStateCatalog = competencyGraph.getByRole("region", { name: /REQ-061 competency state catalog/i });
  for (const state of ["not started", "learning", "ready", "attempted", "demonstrated", "not demonstrated", "under review", "appealed", "waived"]) {
    await expect(competencyStateCatalog.getByText(state, { exact: true }).first()).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "Student support", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Student support teams", exact: true })).toBeVisible();
  const sharedMentorNotes = page.getByRole("region", { name: /REQ-137 student-visible mentor notes/i });
  await expect(sharedMentorNotes).toBeVisible();
  await expect(sharedMentorNotes).toContainText("Cloud Architecture revision checkpoint");
  await expect(sharedMentorNotes).toContainText("Student visible");
  await expect(sharedMentorNotes.getByText("REQ-137:student-visible-mentor-notes", { exact: true })).toBeVisible();
  await expect(sharedMentorNotes.getByText("REQ-137:mentor-only-note-shielding", { exact: true })).toBeVisible();
  await expect(page.getByText(/clarifying data-tier failure modes/i)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /workflow events/i })).toBeVisible();
});

test("student can review coaching reports", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /coaching reports/i }).click();

  await expect(page).toHaveURL(/\/student\/coaching-reports$/);
  const reports = page.getByRole("region", { name: /REQ-120 coaching reports/i });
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
  await expect(detail).toContainText("Architecture assessment rubric");
  await expect(detail).toContainText("Cloud architecture instructor review");
  await expect(detail).toContainText("Focused revision block");
  await expect(detail).toContainText("Document tradeoffs");
  await expect(detail).toContainText("Secure test items, answer keys, and restricted prompts are excluded");

  const traceEvidence = page.getByRole("region", { name: /REQ-120 coaching report trace evidence/i });
  await expect(traceEvidence).toBeVisible();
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
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /self-paced acceleration/i })).toBeVisible();
  await expect(page.getByText(/Prior knowledge check/i)).toBeVisible();
  await expect(page.getByText(/Pre-assessment or performance task can open immediately/i)).toBeVisible();
  await page.getByRole("button", { name: /request course acceleration/i }).click();
  await expect(page.getByText(/Mentor review requested/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /acceleration requested/i }).first()).toBeDisabled();

  await page.getByRole("button", { name: /^admin$/i }).click();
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
  await page.goto("/");
  const addRequest = page.getByRole("region", { name: /REQ-052 eligible course add request/i });
  await expect(addRequest).toBeVisible();
  await expect(addRequest).toContainText("Planned term work complete");
  await expect(addRequest).toContainText("Cloud Deployment and Operations can be requested for the current term");
  await expect(addRequest).toContainText("Required planned work is complete");
  await expect(addRequest.getByText("REQ-052:planned-term-complete", { exact: true })).toBeVisible();
  await expect(addRequest.getByText("REQ-052:eligible-course-add-request", { exact: true })).toBeVisible();

  await addRequest.getByRole("button", { name: /request course add/i }).click();
  await expect(addRequest.getByRole("button", { name: /course add requested/i })).toBeDisabled();

  await page.getByRole("button", { name: /^admin$/i }).click();
  await expect(page.getByText("degree_plan.acceleration_requested", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("student:Avery - course:cloud-operations", { exact: true }).first()).toBeVisible();
});

test("student self-enrollment is blocked when policy gates fail", async ({ page }) => {
  await page.goto("/");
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
  await page.goto("/");
  await page.getByRole("button", { name: /request course acceleration/i }).click();
  await page.getByRole("button", { name: /^mentor$/i }).click();

  const workbench = page.getByRole("region", { name: /REQ-128 mentor workbench/i });
  await expect(workbench).toBeVisible();
  await expect(workbench.getByRole("heading", { name: /mentor workbench/i })).toBeVisible();
  await expect(workbench).toContainText("Pending requests");
  await expect(workbench).toContainText("Inactive learners");
  await expect(workbench).toContainText("Open cases");
  await expect(workbench).toContainText("REQ-128:mentor-workbench-screen");
  await expect(workbench).toContainText("REQ-128:learner-priority-triage");
  await expect(workbench).toContainText("REQ-128:mentor-action-queue");
  await expect(workbench).toContainText("REQ-128:assigned-learner-context");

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
  await roster.getByRole("group", { name: /sam rivera roster row - urgent outreach/i }).getByRole("button", { name: /open 360 view/i }).click();
  const student360 = page.getByRole("region", { name: /REQ-131 360-degree student view/i });
  await expect(student360).toBeVisible();
  await expect(student360.getByRole("heading", { name: /360-degree student view/i })).toBeVisible();
  await expect(student360.getByRole("heading", { name: /sam rivera/i })).toBeVisible();
  await expect(student360).toContainText("Behind by 11 days");
  await expect(student360).toContainText("Linux OA window closes Jul 5");
  await expect(student360).toContainText("Cloud Architecture - Active - Submit clarified tradeoff evidence");
  await expect(student360).toContainText("CASE-312: Assessment access (Open)");
  await expect(student360).toContainText("REQ-131:open-student-360-view");
  await expect(student360).toContainText("REQ-131:student-context-aggregation");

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

  const review = page.getByRole("region", { name: /REQ-053 mentor acceleration request review/i });
  await expect(review).toBeVisible();
  await expect(review).toContainText("Cloud Deployment and Operations");
  await expect(review.getByText("REQ-053:mentor-acceleration-decisions", { exact: true })).toBeVisible();
  await expect(review.getByText("REQ-133:mentor-acceleration-approval-rejection", { exact: true })).toBeVisible();
  await expect(review.getByRole("button", { name: /reject acceleration request/i })).toBeVisible();
  await expect(review.getByRole("button", { name: /modify acceleration request/i })).toBeVisible();

  await review.getByRole("button", { name: /approve acceleration request/i }).click();
  await expect(review.getByText("Approved", { exact: true })).toBeVisible();
  await expect(review.getByRole("button", { name: /approve acceleration request/i })).toBeDisabled();

  await page.getByRole("button", { name: /^admin$/i }).click();
  await expect(page.getByText("degree_plan.acceleration_approved", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("mentor:Morgan - course:cloud-operations", { exact: true }).first()).toBeVisible();
});

test("student can review the dedicated Degree Plan screen", async ({ page }) => {
  await page.goto("/student/degree-plan");
  await expect(page.getByRole("heading", { name: /^degree plan$/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-048 degree plan screen/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /program map/i })).toBeVisible();
  await expect(page.getByText(/Competency units completed/i)).toBeVisible();
  await expect(page.getByText(/Current term load/i)).toBeVisible();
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

  const competencyGraph = page.getByRole("region", { exact: true, name: "REQ-057 competency graph" });
  await competencyGraph.scrollIntoViewIfNeeded();
  await expect(competencyGraph).toBeVisible();
  await expect(competencyGraph).toContainText("Network security foundations");
  await expect(competencyGraph).toContainText("Cloud deployment automation");
  await expect(competencyGraph).toContainText("Design resilient workloads, Select managed services, Apply least privilege, Monitor incidents");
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

test("student dashboard supports desktop and mobile screenshot review", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeVisible();
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /next best action/i })).toBeVisible();
  await expect(page.getByText(/submit performance assessment/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-039 student dashboard trace evidence/i })).toBeVisible();
  await expect(page.getByText("REQ-039:progress-summary", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-039:next-best-action", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-039:course-plan-access", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-039:support-context", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-046 dashboard core student state performance/i })).toBeVisible();
  await expect(page.getByText("REQ-046:performance-budget", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-040 current term course summary/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-051 course visibility summary/i })).toBeVisible();
  await expect(page.getByText("REQ-040:term-dates", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-040:course-status-counts", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i })).toBeVisible();
  await expect(page.getByText("REQ-044:blockers-above-lower-priority", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-044:academic-operational-blockers", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-043 upcoming student appointments and tasks/i })).toBeVisible();
  await expect(page.getByText("REQ-043:assessment-appointments", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-043:mentor-meetings", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-043:support-tasks", { exact: true })).toBeVisible();
  await page.screenshot({ fullPage: true, path: "test-results/student-dashboard-desktop.png" });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeVisible();
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /active courses/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-046 dashboard core student state performance/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-040 current term course summary/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-051 course visibility summary/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-043 upcoming student appointments and tasks/i })).toBeVisible();
  await page.screenshot({ fullPage: true, path: "test-results/student-dashboard-mobile.png" });
});

test("student can open an active course from dashboard and degree plan", async ({ page }) => {
  await page.goto("/");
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

  await page.getByRole("button", { name: /back to dashboard/i }).click();
  await page.getByRole("button", { name: /open linux foundations/i }).click();
  await expect(page).toHaveURL(/\/student\/courses\/linux-foundations$/);
  await expect(page.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeVisible();
  await page.getByRole("button", { name: /start unit/i }).click();
  await page.getByRole("button", { name: /complete unit/i }).click();
  const firstResourceAction = page.getByRole("button", { name: /view resource/i }).first();
  await firstResourceAction.scrollIntoViewIfNeeded();
  await firstResourceAction.evaluate((element: HTMLElement) => element.click());
  const practiceAction = page.getByRole("button", { name: /attempt practice/i });
  await practiceAction.scrollIntoViewIfNeeded();
  await practiceAction.evaluate((element: HTMLElement) => element.click());
  await page.getByRole("button", { name: /^admin$/i }).click();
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
  const center = page.getByRole("region", { exact: true, name: "REQ-085 assessment center" });
  await expect(center).toBeVisible();
  await expect(center).toContainText("Assessment center");
  await expect(center).toContainText("Track assessment readiness, submissions, evaluator feedback, and issue resolution");
  await expect(center).toContainText("1 ready");
  await expect(center).toContainText("2 submitted");
  await expect(center).toContainText("2 issues");
  const typeCatalog = center.getByRole("region", { name: /REQ-087 assessment type catalog/i });
  await expect(typeCatalog).toContainText("Objective");
  await expect(typeCatalog).toContainText("Performance");
  await expect(typeCatalog).toContainText("Pre-assessment");
  await expect(typeCatalog).toContainText("Certification");
  await expect(typeCatalog).toContainText("Lab");
  await expect(typeCatalog).toContainText("External vendor assessment");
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
  await expect(center).toContainText("Linux Foundations");
  await expect(center).toContainText("Pre-assessment completed");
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
  await expect(performanceWorkflow).toContainText("implementation-evidence.zip");
  await expect(performanceWorkflow).toContainText("operations-runbook.pdf");
  await expect(performanceWorkflow).toContainText("competency.state_changed");
  const policyRequests = center.getByRole("region", { name: /REQ-093 retake and appeal policy requests/i });
  await expect(policyRequests).toContainText("Retake and appeal requests");
  await expect(policyRequests).toContainText("Retake policy permits a new objective assessment attempt");
  await expect(policyRequests).toContainText("Appeal policy permits review");
  await policyRequests.getByRole("button", { name: /^request retake$/i }).click();
  await expect(policyRequests.getByRole("button", { name: /retake requested/i })).toBeDisabled();
  await policyRequests.getByRole("button", { name: /^request appeal$/i }).click();
  await expect(policyRequests.getByRole("button", { name: /appeal requested/i })).toBeDisabled();
  await expect(policyRequests.getByRole("button", { name: /appeal unavailable/i })).toBeDisabled();
  await expect(policyRequests).toContainText("Policy window closed");
  await expect(center).toContainText("Cloud Architecture");
  await expect(center).toContainText("architecture-diagram.pdf, tradeoff-analysis.docx");
  await expect(center).toContainText("REQ-085:assessment-readiness-queue");
  await expect(center).toContainText("REQ-085:submission-feedback-tracking");
  await expect(center).toContainText("REQ-085:assessment-issue-resolution");
  await expect(center).toContainText("REQ-087:assessment-type-catalog");
  await expect(center).toContainText("REQ-091:assessment-result-states");
  await expect(center).toContainText("REQ-088:eligibility-status");
  await expect(center).toContainText("REQ-088:missing-prerequisites");
  await expect(center).toContainText("REQ-089:objective-assessment-scheduling");
  await expect(center).toContainText("REQ-089:vendor-proctoring-handoff");
  await expect(center).toContainText("REQ-101:student-confirmation-notification");
  await expect(center).toContainText("REQ-098:objective-assessment-scheduling-eligibility-check");
  await expect(center).toContainText("REQ-097:objective-assessment-workflow");
  await expect(center).toContainText("REQ-097:objective-assessment-audit-linkage");
  await expect(center).toContainText("REQ-108:performance-assessment-workflow");
  await expect(center).toContainText("REQ-108:performance-assessment-audit-linkage");
  await expect(center).toContainText("REQ-109:multi-artifact-upload");
  await expect(center).toContainText("REQ-093:policy-permitted-retake");
  await expect(center).toContainText("REQ-093:policy-permitted-appeal");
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
  await expect(center).toContainText("implementation-evidence.zip");
  await expect(center).toContainText("deployment-notes.pdf");
  await expect(center).toContainText("competency.state_changed");
  await expect(center).toContainText("REQ-090:performance-artifact-submission");
  await expect(center).toContainText("REQ-109:multi-artifact-upload");
  await expect(center).toContainText("REQ-111:artifact-submission-validation");
  await expect(center).toContainText("REQ-112:evaluator-queue-assignment");
  await expect(center).toContainText("Performance evaluator queue");
  await expect(center).toContainText("assessment.evaluator_queue_assigned");
  await expect(center).toContainText("REQ-090:submission-audit-trail");
});

test("assessment submission and evaluator rubric finalization update audit trail", async ({ page }) => {
  await page.goto("/");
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
  await expect(page.getByText("REQ-090:performance-artifact-submission").first()).toBeVisible();
  await expect(page.getByText("REQ-109:multi-artifact-upload").first()).toBeVisible();
  await expect(page.getByText("REQ-112:evaluator-queue-assignment").first()).toBeVisible();

  await page.getByRole("button", { name: /^evaluator$/i }).click();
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
  await expect(page.getByRole("heading", { name: /performance assessment rubric review/i })).toBeVisible();
  await expect(page.getByLabel(/submission status/i)).toHaveValue("All statuses");
  await expect(page.getByLabel(/assessment type/i)).toHaveValue("All assessment types");
  await expect(page.getByText(/assigned evaluators review performance assessment submissions/i)).toBeVisible();
  await expect(page.getByText(/performance evaluator queue/i).first()).toBeVisible();
  await expect(page.getByText(/queued for evaluator review/i).first()).toBeVisible();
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
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-152:structured-feedback");
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-152:narrative-feedback");
  await expect(page.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i })).toContainText("REQ-152:evaluator-feedback");
  await evaluatorFeedback.getByLabel(/improvement areas/i).fill("Add measurable recovery evidence for the data tier.");
  await evaluatorFeedback.getByLabel(/narrative feedback/i).fill("The submission is close; strengthen the recovery narrative before final review.");
  await expect(evaluatorFeedback.getByLabel(/improvement areas/i)).toHaveValue("Add measurable recovery evidence for the data tier.");
  await expect(evaluatorFeedback.getByLabel(/narrative feedback/i)).toHaveValue("The submission is close; strengthen the recovery narrative before final review.");
  await expect(page.getByText("assessment.feedback_updated", { exact: true })).toBeVisible();
  await page.getByLabel(/rubric dimension score/i).nth(2).fill("4");
  await expect(page.getByText(/Current structured score: 10\/12 across 3 rubric criteria/i)).toBeVisible();
  await expect(page.getByText("assessment.rubric_scored", { exact: true })).toBeVisible();
  await page.getByLabel(/assessment type/i).selectOption("Performance");
  await expect(page.getByText(/cloud architecture - performance assessment/i)).toBeVisible();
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
  await page.getByRole("button", { name: /^student$/i }).click();
  await page.getByRole("button", { name: /open cloud architecture/i }).click();
  const returnedResult = page.getByRole("region", { name: /REQ-115 returned evaluation result/i });
  await expect(returnedResult).toBeVisible();
  await expect(returnedResult).toContainText("Your Cloud Architecture evaluation result is available.");
  await expect(returnedResult).toContainText("Student portal");
  await expect(returnedResult).toContainText("All mapped competencies are demonstrated");
  await expect(returnedResult).toContainText("REQ-115:evaluation-result-returned");
  await page.getByRole("button", { name: /^admin$/i }).click();
  await expect(page.getByText("assessment.result_received", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("assessment.coaching_report_available", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Completed").first()).toBeVisible();
});

test("student can revise and resubmit when evaluator allows revision", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^evaluator$/i }).click();
  await page.getByRole("button", { name: /request revision/i }).click();

  await page.getByRole("button", { name: /^student$/i }).click();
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

test("mentor can inspect student plan, attempts, support cases, and activity", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^mentor$/i }).click();
  await expect(page.getByRole("heading", { name: /mentor view: avery johnson/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /degree progress guidance/i })).toBeVisible();
  await expect(page.getByText(/guiding avery through current-term completion/i)).toBeVisible();
  await expect(page.getByText(/mentor degree progress 3 of 20 CUs/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /term planning/i })).toBeVisible();
  await expect(page.getByText(/resolve prerequisite blocker after linux evidence is accepted/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /update term plan/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /assessment attempts/i })).toBeVisible();
  const mentorReports = page.getByRole("region", { name: /REQ-125 mentor authorized coaching reports/i });
  await expect(mentorReports).toBeVisible();
  await expect(mentorReports).toContainText("Cloud Architecture coaching report");
  await expect(mentorReports).toContainText("Clarify data-tier failure modes");
  await expect(mentorReports).toContainText("REQ-125:mentor-authorized-coaching-report");
  await expect(mentorReports).toContainText("REQ-125:role-scoped-coaching-report-api");
  await expect(page.getByRole("heading", { name: /support cases/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /degree plan/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /access scope/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /recent audit events/i })).toBeHidden();
});

test("staff workbenches expose filters and admin-only platform controls", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^instructor$/i }).click();
  const instructorWorkbench = page.getByRole("region", { name: /REQ-139 instructor workbench/i });
  await expect(instructorWorkbench).toBeVisible();
  await expect(instructorWorkbench.getByRole("heading", { name: /instructor workbench/i })).toBeVisible();
  await expect(instructorWorkbench).toContainText("Assigned domains");
  await expect(instructorWorkbench).toContainText("Learners in view");
  await expect(instructorWorkbench).toContainText("Support requests");
  await expect(instructorWorkbench).toContainText("Avg pass rate");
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
  const assignedStudents = page.getByRole("region", { name: /REQ-140 instructor assigned students/i });
  await expect(assignedStudents).toBeVisible();
  await expect(assignedStudents.getByText(/avery johnson/i)).toBeVisible();
  await expect(assignedStudents.getByText(/Course: Cloud Architecture/i)).toBeVisible();
  await expect(assignedStudents.getByText(/Domain: Linux Administration/i)).toBeVisible();
  await expect(assignedStudents.getByText(/Basis: Instructional domain coverage/i)).toBeVisible();
  await expect(assignedStudents.getByText("REQ-140:instructor-assigned-students").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /assessment faculty teams/i })).toBeVisible();
  await expect(page.getByText(/cloud assessment faculty/i)).toBeVisible();
  const competencyGapReports = page.getByRole("region", { name: /REQ-142 instructor competency gaps and coaching reports/i });
  await expect(competencyGapReports).toBeVisible();
  await expect(competencyGapReports).toContainText("3 gaps in view");
  await expect(competencyGapReports).toContainText("Document tradeoffs");
  await expect(competencyGapReports).toContainText("Cloud Architecture coaching report");
  await expect(competencyGapReports).toContainText("SUB-1042 coaching report");
  await expect(competencyGapReports).toContainText("Linux objective readiness coaching report");
  await expect(competencyGapReports).toContainText("Cloud security prerequisite coaching report");
  await expect(competencyGapReports).toContainText("Review data-tier failure modes");
  await expect(competencyGapReports.getByText("REQ-142:instructor-competency-gap-report").first()).toBeVisible();
  await expect(competencyGapReports.getByText("REQ-142:instructor-coaching-report-view", { exact: true })).toBeVisible();
  await expect(competencyGapReports.getByText("REQ-142:instructor-gap-coaching-action").first()).toBeVisible();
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
  await expect(instructorRecommendations).toContainText("Architecture tradeoff revision plan");
  await expect(instructorRecommendations).toContainText("Service configuration lab");
  await expect(instructorRecommendations).toContainText("Least privilege scenario guide");
  await expect(instructorRecommendations.getByRole("button", { name: /recommendation sent/i })).toBeDisabled();
  await expect(instructorRecommendations.getByText("REQ-143:instructor-study-plan-recommendation", { exact: true })).toBeVisible();
  await expect(instructorRecommendations.getByText("REQ-143:instructor-resource-recommendation", { exact: true })).toBeVisible();
  await expect(instructorRecommendations.getByText("REQ-143:recommendation-audit-trail", { exact: true })).toBeVisible();
  await instructorRecommendations.getByRole("button", { name: /send resource/i }).first().click();
  await expect(instructorRecommendations).toContainText("2 sent recommendations");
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
  await expect(page.getByRole("heading", { name: /course-level metrics/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /platform health/i })).toBeHidden();

  await page.getByRole("button", { name: /^curriculum author$/i }).click();
  await expect(page.getByRole("heading", { name: /curriculum authors and course designers/i })).toBeVisible();
  await expect(page.getByText(/riley chen/i)).toBeVisible();
  await expect(page.getByText(/cloud curriculum blueprint/i).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /course design review/i })).toBeVisible();
  await page.getByLabel(/^Program$/).selectOption("Technology college");
  await expect(page.getByText(/linux foundations redesign/i).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /^managing cloud security$/i })).toBeHidden();
  await page.getByLabel(/^Publishing state$/).selectOption("Draft");
  await expect(page.getByText(/assessment alignment/i).first()).toBeVisible();
  await expect(page.getByText(/accessibility review/i).first()).toBeVisible();

  await page.getByRole("button", { name: /^support$/i }).click();
  await expect(page.getByRole("heading", { name: /support knowledge search/i })).toBeVisible();
  await expect(page.getByText(/support case command center/i)).toBeVisible();
  await expect(page.getByText("Route case", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Student support teams", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Student success support", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Technical learning support", exact: true })).toBeVisible();
  await page.getByLabel(/^Support team$/).selectOption("Technical learning support");
  await expect(page.getByText(/case-287: linux lab connection/i)).toBeVisible();
  await expect(page.getByText(/case-312: assessment access/i)).toBeHidden();
  await expect(page.getByRole("heading", { name: /assessment operations teams/i })).toBeVisible();
  await expect(page.getByText(/assessment operations scheduling/i)).toBeVisible();
  await page.getByLabel(/^Topic$/).selectOption("Accessibility resources");
  await expect(page.getByText(/accessibility accommodation request steps/i)).toBeVisible();

  await page.getByRole("button", { name: /^admin$/i }).click();
  await expect(page.getByRole("heading", { name: /platform health/i })).toBeVisible();
  await expect(page.getByText("instructor.study_plan_recommended", { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/instructor:Prof\. Nia Brooks/i).first()).toBeVisible();
  await expect(page.getByText(/student:Sam Rivera/i).first()).toBeVisible();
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
  await expect(page.getByRole("heading", { name: /platform maintenance teams/i })).toBeVisible();
  await expect(page.getByText(/engineering reliability/i)).toBeVisible();
  await expect(page.getByText(/devops platform operations/i)).toBeVisible();
  await expect(page.getByText(/data platform stewardship/i)).toBeVisible();
  await expect(page.getByText(/platform integrations/i)).toBeVisible();
  await expect(page.getByText("Maintain service health", { exact: true })).toBeVisible();
  await expect(page.getByText("Operate deployment pipelines", { exact: true })).toBeVisible();
  await expect(page.getByText("Monitor event ingestion", { exact: true })).toBeVisible();
  await expect(page.getByText("Maintain integration adapters", { exact: true })).toBeVisible();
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
  await page.getByLabel(/^Effectiveness status$/).selectOption("Needs intervention");
  await expect(contentEffectivenessAdmin).toContainText("Cost, reliability, and operations tradeoffs");
  await expect(contentEffectivenessAdmin.getByText("Fault domains and recovery objectives")).toHaveCount(0);
  await expect(page.getByText(/open edx adapter/i)).toBeVisible();
  await expect(page.getByText(/assessment vendor adapter/i)).toBeVisible();
  await expect(page.getByText(/third-party tool adapter/i)).toBeVisible();
  await expect(page.getByText(/proctoring vendor adapter/i)).toBeVisible();
  await expect(page.getByText(/salesforce\/contact-center adapter/i).first()).toBeVisible();
  await expect(page.getByText(/sis adapter/i)).toBeVisible();
  await expect(page.getByText(/api latency/i).first()).toBeVisible();
  await expect(page.getByText(/compared with tightly coupled lms-only architecture/i)).toBeVisible();
  await expect(page.getByText(/adapter fallbacks, degraded-state reporting/i)).toBeVisible();
  await expect(page.getByText(/versioned adapter contracts let open edx/i)).toBeVisible();
  await expect(page.getByText(/canonical event streams and normalized analytics models extract/i)).toBeVisible();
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
  await expect(page.getByRole("region", { name: /REQ-031 human-supported role tools evidence/i })).toBeVisible();
  await expect(page.getByText(/mentor: mentor intervention planner/i)).toBeVisible();
  await expect(page.getByText(/evaluator: evaluator decision workbench/i)).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-036 academic action audit evidence/i })).toBeVisible();
  await expect(page.getByText(/assessment submission and results/i)).toBeVisible();
  await expect(page.getByText(/event_id, actor_id, subject_id, timestamp, source_service, correlation_id - REQ-036:assessment-actions/i)).toBeVisible();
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
});

test("admin can see manual academic review for exceptional competency changes", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /^admin$/i }).click();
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

  await page.getByRole("button", { name: /^mentor$/i }).click();
  await expect(page.getByRole("region", { name: /REQ-031 role-specific human support tools/i })).toBeVisible();
  await expect(page.getByText(/mentor intervention planner/i)).toBeVisible();
  await expect(page.getByText(/sort risk roster/i)).toBeVisible();

  await page.getByRole("button", { name: /^evaluator$/i }).click();
  await expect(page.getByText(/evaluator decision workbench/i)).toBeVisible();
  await expect(page.getByText(/open review/i).first()).toBeVisible();

  await page.getByRole("button", { name: /^support$/i }).click();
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
  await page.goto("/?analyticsRecommendations=unavailable");
  await expect(page.getByText(/what should i do next\?/i)).toBeVisible();
  await expect(page.getByText(/submit performance assessment/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /upload artifacts/i })).toBeEnabled();
  await expect(page.getByRole("button", { name: /open course/i }).first()).toBeEnabled();
  await expect(page.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /REQ-043 upcoming student appointments and tasks/i })).toBeVisible();
  await expect(page.getByRole("status", { name: /analytics recommendations unavailable/i })).toBeVisible();
  await expect(page.getByText(/core dashboard actions remain available from local student state/i)).toBeVisible();
  await expect(page.getByText("REQ-047:analytics-recommendations-isolated", { exact: true })).toBeVisible();
  await expect(page.getByText("REQ-047:dashboard-usable-fallback", { exact: true })).toBeVisible();
});

test("navigation uses paths and exposes admin role management", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /role assignments/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { level: 1, name: /role assignments/i })).toBeVisible();
  await page.getByRole("link", { name: /curriculum content/i }).click();
  await expect(page).toHaveURL(/\/admin\/curriculum-content$/);
  await expect(page.getByRole("region", { name: /REQ-159 curriculum and content admin/i })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /feature flags/i })).toBeVisible();
});
