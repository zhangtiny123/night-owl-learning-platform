import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SessionStore } from "@/auth/session";
import { createNightOwlQueryClient, protectedQueryKey } from "@/queryClient";
import { NightOwlApp } from "./NightOwlApp";

const principal = {
  actor_id: "student:Avery",
  permissions: ["learning:read"],
  role: "student",
  subject: "student-subject"
};

const dashboard = {
  degree_plan: {
    active: true,
    id: 10,
    items: [{
      blocker_reason: "",
      code: "D101",
      description: "Course description",
      id: 21,
      status: "in_progress",
      term_label: "Term 1",
      title: "Systems Foundations"
    }],
    program_code: "BSCS",
    program_title: "Bachelor of Science, Computer Science"
  },
  next_action: {
    href: "/student/courses/21",
    kind: "continue_course",
    label: "Continue D101"
  },
  progress: {
    completed_courses: 2,
    completion_percent: 40,
    total_courses: 5
  },
  student: {
    display_name: "Avery Johnson",
    external_ref: "student:Avery",
    program_code: "BSCS",
    program_title: "Bachelor of Science, Computer Science"
  }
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

function createDeferredResponse() {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((complete) => {
    resolve = complete;
  });
  return { promise, resolve };
}

function navigate(pathname: string) {
  act(() => {
    window.history.pushState({}, "", pathname);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
}

describe("NightOwlApp", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState({}, "", "/student");
    vi.stubGlobal("fetch", vi.fn<typeof fetch>());
    vi.stubGlobal("scrollTo", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends an anonymous student route to the owned sign-in screen", async () => {
    render(<NightOwlApp />);

    expect(await screen.findByRole("heading", { name: /your academic work/i })).toBeVisible();
    expect(window.location.pathname).toBe("/login");
    expect(screen.getByRole("button", { name: /^sign in$/i })).toBeVisible();
  });

  it("renders persisted student context through the typed v1 client", async () => {
    saveSession();
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementation(async (input) => {
      const path = String(input);
      if (path === "/api/v1/me") return apiResponse(principal);
      if (path === "/api/v1/me/dashboard") return apiResponse(dashboard);
      throw new Error(`Unexpected request: ${path}`);
    });

    render(<NightOwlApp />);

    expect(await screen.findByRole("heading", { name: /welcome back, avery/i })).toBeVisible();
    expect(screen.getByText("Bachelor of Science, Computer Science")).toBeVisible();
    expect(screen.getByText(/D101 · Systems Foundations/)).toBeVisible();
    expect(screen.getByRole("link", { name: /open course/i })).toHaveAttribute(
      "href",
      "/student/courses/21"
    );
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/me/dashboard", expect.objectContaining({
      headers: expect.objectContaining({ Authorization: "Bearer access-token" })
    }));
  });

  it("does not let a verified non-student principal enter the student route", async () => {
    saveSession();
    vi.mocked(fetch).mockResolvedValue(apiResponse({ ...principal, actor_id: "admin:Robin", role: "admin" }));

    render(<NightOwlApp />);

    expect(await screen.findByRole("heading", { name: /workspace is not available/i })).toBeVisible();
    await waitFor(() => expect(window.location.pathname).toBe("/forbidden"));
    expect(screen.getByText(/will not guess or elevate your role/i)).toBeVisible();
  });

  it("clears a session rejected by the dashboard and returns to sign-in", async () => {
    saveSession();
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementation(async (input) => {
      if (String(input) === "/api/v1/me") return apiResponse(principal);
      if (String(input) === "/api/v1/me/dashboard") return apiResponse({}, 401);
      throw new Error(`Unexpected request: ${String(input)}`);
    });

    render(<NightOwlApp />);

    expect(await screen.findByRole("heading", { name: /your academic work/i })).toBeVisible();
    expect(window.location.pathname).toBe("/login");
    expect(new SessionStore().readSession()).toBeNull();
  });

  it("invalidates a session when a late 401 arrives after its route unmounts", async () => {
    saveSession();
    const lateDashboard = createDeferredResponse();
    vi.mocked(fetch).mockImplementation(async (input) => {
      if (String(input) === "/api/v1/me") return apiResponse(principal);
      if (String(input) === "/api/v1/me/dashboard") return lateDashboard.promise;
      throw new Error(`Unexpected request: ${String(input)}`);
    });

    render(<NightOwlApp />);
    expect(await screen.findByLabelText("Loading academic overview")).toBeVisible();
    navigate("/forbidden");
    expect(await screen.findByRole("heading", { name: /workspace is not available/i })).toBeVisible();

    lateDashboard.resolve(apiResponse({}, 401));
    await waitFor(() => expect(new SessionStore().readSession()).toBeNull());

    navigate("/student");
    expect(await screen.findByRole("heading", { name: /your academic work/i })).toBeVisible();
    expect(window.location.pathname).toBe("/login");
  });

  it("keeps one coherent stale-data view when a dashboard refresh fails", async () => {
    saveSession();
    let dashboardCalls = 0;
    vi.mocked(fetch).mockImplementation(async (input) => {
      if (String(input) === "/api/v1/me") return apiResponse(principal);
      if (String(input) === "/api/v1/me/dashboard") {
        dashboardCalls += 1;
        return dashboardCalls === 1 ? apiResponse(dashboard) : apiResponse({}, 503);
      }
      throw new Error(`Unexpected request: ${String(input)}`);
    });

    render(<NightOwlApp />);
    expect(await screen.findByRole("heading", { name: /welcome back, avery/i })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

    expect(await screen.findByText(
      /showing the last loaded academic context/i,
      {},
      { timeout: 4_000 }
    )).toBeVisible();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByText(/D101 · Systems Foundations/)).toBeVisible();
  });

  it("removes cached academic data when dashboard permission is revoked", async () => {
    saveSession();
    let dashboardCalls = 0;
    vi.mocked(fetch).mockImplementation(async (input) => {
      if (String(input) === "/api/v1/me") return apiResponse(principal);
      if (String(input) === "/api/v1/me/dashboard") {
        dashboardCalls += 1;
        return dashboardCalls === 1 ? apiResponse(dashboard) : apiResponse({}, 403);
      }
      throw new Error(`Unexpected request: ${String(input)}`);
    });

    render(<NightOwlApp />);
    expect(await screen.findByText(/D101 · Systems Foundations/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

    expect(await screen.findByRole("heading", { name: /workspace is not available/i })).toBeVisible();
    expect(window.location.pathname).toBe("/forbidden");
    expect(screen.queryByText(/D101 · Systems Foundations/)).not.toBeInTheDocument();
  });

  it("removes actor-scoped cache when a late 403 arrives after its route unmounts", async () => {
    saveSession();
    const queryClient = createNightOwlQueryClient();
    const lateDashboard = createDeferredResponse();
    let dashboardCalls = 0;
    vi.mocked(fetch).mockImplementation(async (input) => {
      if (String(input) === "/api/v1/me") return apiResponse(principal);
      if (String(input) === "/api/v1/me/dashboard") {
        dashboardCalls += 1;
        return dashboardCalls === 1 ? apiResponse(dashboard) : lateDashboard.promise;
      }
      throw new Error(`Unexpected request: ${String(input)}`);
    });

    render(<NightOwlApp client={queryClient} />);
    expect(await screen.findByText(/D101 · Systems Foundations/)).toBeVisible();
    expect(queryClient.getQueryData(protectedQueryKey(principal.actor_id, "student-dashboard"))).toEqual(dashboard);
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    await waitFor(() => expect(dashboardCalls).toBe(2));
    navigate("/forbidden");
    expect(await screen.findByRole("heading", { name: /workspace is not available/i })).toBeVisible();

    lateDashboard.resolve(apiResponse({}, 403));
    await waitFor(() => {
      expect(queryClient.getQueryData(protectedQueryKey(principal.actor_id, "student-dashboard"))).toBeUndefined();
    });
  });
});
