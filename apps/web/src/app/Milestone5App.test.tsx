import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SessionStore } from "@/auth/session";
import { courseWorkspaceFixture, learningContextFixture, masteryFixture } from "@/test/milestone5Fixtures";
import { NightOwlApp } from "./NightOwlApp";

const principal = {
  actor_id: "student:Avery",
  permissions: ["learning:read"],
  role: "student",
  subject: "student-subject"
};

function apiResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify({ api_version: "v1", data }), {
    headers: { "Content-Type": "application/json", "X-API-Version": "v1" },
    status
  });
}

function saveSession() {
  new SessionStore().writeSession({
    accessToken: "access-token",
    expiresAt: Date.now() + 300_000,
    refreshToken: "refresh-token",
    tokenType: "Bearer"
  });
}

function installApi(overrides: Record<string, unknown | Response> = {}) {
  const responses: Record<string, unknown | Response> = {
    "/api/v1/me": principal,
    "/api/v1/me/learning-context": learningContextFixture,
    "/api/v1/courses/21/workspace": courseWorkspaceFixture,
    "/api/v1/me/mastery": masteryFixture,
    ...overrides
  };
  vi.mocked(fetch).mockImplementation(async (input) => {
    const path = String(input);
    const value = responses[path];
    if (value instanceof Response) return value;
    if (value !== undefined) return apiResponse(value);
    throw new Error(`Unexpected request: ${path}`);
  });
}

describe("Milestone 5 student learning routes", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    saveSession();
    vi.stubGlobal("fetch", vi.fn<typeof fetch>());
    vi.stubGlobal("scrollTo", vi.fn());
  });

  afterEach(() => vi.unstubAllGlobals());

  it("renders the SIS-verified course list with focused primary navigation", async () => {
    window.history.replaceState({}, "", "/student/courses");
    installApi();

    render(<NightOwlApp />);

    await screen.findByText("Good");
    expect(screen.getByRole("heading", { level: 1, name: "Courses" })).toHaveFocus();
    expect(screen.getByRole("link", { name: /open course/i })).toHaveAttribute("href", "/student/courses/21");
    const navigation = screen.getAllByRole("navigation", { name: "Student workspace" })[0];
    expect(within(navigation).getByRole("link", { name: "Courses" })).toHaveAttribute("aria-current", "page");
    expect(within(navigation).queryByRole("link", { name: /legacy/i })).not.toBeInTheDocument();
  });

  it("renders a working, safe course resource and persisted competency context", async () => {
    window.history.replaceState({}, "", "/student/courses/21");
    installApi();

    render(<NightOwlApp />);

    expect(await screen.findByRole("heading", { level: 1, name: "Seed Data Validation" })).toHaveFocus();
    const nextResource = screen.getByRole("link", { name: /open next resource/i });
    expect(nextResource).toHaveAttribute("href", "/school-content/D567/seed-data-loading");
    expect(nextResource).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("heading", { name: "Learning path" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Competency context" })).toBeVisible();
    expect(screen.getByText(/evidence recorded/i)).toBeVisible();
  });

  it("keeps a blocked workspace readable without rendering resource launch actions", async () => {
    window.history.replaceState({}, "", "/student/courses/21");
    const blocked = structuredClone(courseWorkspaceFixture);
    blocked.course.status = "blocked";
    installApi({ "/api/v1/courses/21/workspace": blocked });

    render(<NightOwlApp />);

    expect(await screen.findByText("Course access is blocked")).toBeVisible();
    expect(screen.getByText("Available after the blocker clears")).toBeVisible();
    expect(screen.queryByRole("link", { name: /open (next )?resource/i })).not.toBeInTheDocument();
  });

  it("retains persisted course structure when the LMS is degraded", async () => {
    window.history.replaceState({}, "", "/student/courses/21");
    const degraded = structuredClone(courseWorkspaceFixture);
    degraded.provider = { ...degraded.provider, message: "School LMS did not respond.", status: "degraded" };
    installApi({ "/api/v1/courses/21/workspace": degraded });

    render(<NightOwlApp />);

    expect(await screen.findByRole("status", { name: "LMS data degraded" })).toBeVisible();
    expect(screen.getByText("Seed data loading")).toBeVisible();
    expect(screen.getByText("Resource temporarily unavailable")).toBeVisible();
    expect(screen.queryByRole("link", { name: /open (next )?resource/i })).not.toBeInTheDocument();
  });

  it("uses truthful empty copy when SIS verification and persisted courses are both unavailable", async () => {
    window.history.replaceState({}, "", "/student/courses");
    const degraded = structuredClone(learningContextFixture);
    degraded.academic_context = { academic_standing: null, effective_term_id: null, enrollment_status: null };
    degraded.courses = [];
    degraded.provider = { ...degraded.provider, message: "School SIS did not respond.", status: "degraded" };
    installApi({ "/api/v1/me/learning-context": degraded });

    render(<NightOwlApp />);

    expect(await screen.findByRole("status", { name: "SIS data degraded" })).toBeVisible();
    expect(screen.getByText(/persisted active plan while school enrollment verification recovers/i)).toBeVisible();
    expect(screen.getByText(/no persisted courses are currently assigned/i)).toBeVisible();
  });

  it("renders mastery progress without exposing proof identifiers", async () => {
    window.history.replaceState({}, "", "/student/progress");
    installApi();

    render(<NightOwlApp />);

    await screen.findByRole("progressbar", { name: "Competencies completed" });
    expect(screen.getByRole("heading", { level: 1, name: "Competency progress" })).toHaveFocus();
    expect(screen.getByRole("progressbar", { name: "Competencies completed" })).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("Seed data recovery")).toBeVisible();
    expect(screen.queryByText("mastery-proof-1")).not.toBeInTheDocument();
    expect(screen.queryByText("evidence:41")).not.toBeInTheDocument();
  });

  it("counts waived competencies as complete and learning work as active", async () => {
    window.history.replaceState({}, "", "/student/progress");
    const stateCoverage = structuredClone(masteryFixture);
    stateCoverage.items[0] = { ...stateCoverage.items[0], proof: null, state: "waived" };
    stateCoverage.items[1] = { ...stateCoverage.items[1], state: "learning" };
    installApi({ "/api/v1/me/mastery": stateCoverage });

    render(<NightOwlApp />);

    expect(await screen.findByRole("progressbar", { name: "Competencies completed" })).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("Completed").parentElement).toHaveTextContent("Completed1");
    expect(screen.getByText("Active").parentElement).toHaveTextContent("Active1");
  });

  it("renders a non-enumerating state for a missing or unowned course", async () => {
    window.history.replaceState({}, "", "/student/courses/21");
    installApi({ "/api/v1/courses/21/workspace": apiResponse({}, 404) });

    render(<NightOwlApp />);

    expect(await screen.findByRole("heading", { level: 1, name: "Course workspace not found" })).toBeVisible();
    expect(screen.getByText(/not available in your current owned learning context/i)).toBeVisible();
    expect(screen.queryByText("Seed Data Validation")).not.toBeInTheDocument();
  });

  it("removes protected content and enters the forbidden boundary after permission rejection", async () => {
    window.history.replaceState({}, "", "/student/courses");
    installApi({ "/api/v1/me/learning-context": apiResponse({}, 403) });

    render(<NightOwlApp />);

    expect(await screen.findByRole("heading", { name: /workspace is not available/i })).toBeVisible();
    expect(window.location.pathname).toBe("/forbidden");
    expect(screen.queryByText("Seed Data Validation")).not.toBeInTheDocument();
  });

  it("renders an explicit empty mastery state", async () => {
    window.history.replaceState({}, "", "/student/progress");
    installApi({ "/api/v1/me/mastery": { count: 0, items: [] } });

    render(<NightOwlApp />);

    expect(await screen.findByText("No competencies are available yet")).toBeVisible();
    expect(screen.getByRole("progressbar", { name: "Competencies completed" })).toHaveAttribute("aria-valuenow", "0");
  });

  it("redirects owned legacy aliases without loading the generated runtime", async () => {
    window.history.replaceState({}, "", "/student/learning");
    installApi();

    render(<NightOwlApp />);

    expect(await screen.findByRole("heading", { level: 1, name: "Courses" })).toBeVisible();
    await waitFor(() => expect(window.location.pathname).toBe("/student/courses"));
    fireEvent.click(screen.getByRole("link", { name: /open course/i }));
    await waitFor(() => expect(window.location.pathname).toBe("/student/courses/21"));
  });
});
