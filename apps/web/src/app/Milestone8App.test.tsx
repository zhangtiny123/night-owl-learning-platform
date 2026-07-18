import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { SessionStore } from "@/auth/session"
import {
  auditFixture,
  mentorInteractionsFixture,
  mentorRosterFixture,
  mentorStudentFixture,
  platformHealthFixture,
  sharedSupportFixture
} from "@/test/milestone8Fixtures"
import { NightOwlApp } from "./NightOwlApp"

const principals = {
  admin: { actor_id: "admin:Alex", permissions: [], role: "admin", subject: "admin-subject" },
  mentor: {
    actor_id: "mentor:Morgan",
    permissions: [],
    role: "mentor",
    subject: "mentor-subject"
  },
  student: {
    actor_id: "student:Avery",
    permissions: [],
    role: "student",
    subject: "student-subject"
  }
} as const

function apiResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify({ api_version: "v1", data }), {
    headers: { "Content-Type": "application/json", "X-API-Version": "v1" },
    status
  })
}

function saveSession() {
  new SessionStore().writeSession({
    accessToken: "access-token",
    expiresAt: Date.now() + 300_000,
    refreshToken: "refresh-token",
    tokenType: "Bearer"
  })
}

describe("Milestone 8 mentor and operational routes", () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    saveSession()
    vi.stubGlobal("fetch", vi.fn<typeof fetch>())
    vi.stubGlobal("scrollTo", vi.fn())
    vi.stubGlobal("crypto", { randomUUID: () => "18de2ca0-53f1-42a9-afd4-c9ec3fb29c48" })
  })

  afterEach(() => vi.unstubAllGlobals())

  it("shows the assignment-scoped mentor risk queue and opens the highest priority student", async () => {
    window.history.replaceState({}, "", "/mentor")
    vi.mocked(fetch).mockImplementation(async (input) =>
      String(input) === "/api/v1/me"
        ? apiResponse(principals.mentor)
        : apiResponse(mentorRosterFixture)
    )
    render(<NightOwlApp />)

    expect(await screen.findByRole("heading", { level: 1, name: "Student risk queue" })).toHaveFocus()
    expect(screen.getByText("Avery Johnson")).toBeVisible()
    expect(screen.getByText("High priority")).toBeVisible()
    const navigation = screen.getAllByRole("navigation", { name: "Mentor workspace" })[0]
    expect(within(navigation).getByRole("link", { name: "Roster" })).toHaveAttribute(
      "aria-current",
      "page"
    )

    fireEvent.click(screen.getByRole("link", { name: "Review Avery Johnson" }))
    await waitFor(() => expect(window.location.pathname).toBe("/mentor/students/1"))
  })

  it("records one student-shared interaction with a stable idempotency key", async () => {
    window.history.replaceState({}, "", "/mentor/students/1")
    let posted = false
    let interactionReads = 0
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const path = String(input)
      if (path === "/api/v1/me") return apiResponse(principals.mentor)
      if (path.endsWith("/interactions") && init?.method === "POST") {
        posted = true
        expect(new Headers(init.headers).get("Idempotency-Key")).toMatch(/^mentor-interaction-/)
        expect(JSON.parse(String(init.body))).toMatchObject({
          channel: "student_portal",
          visibility: "student_shared"
        })
        return apiResponse(
          {
            interaction: {
              ...mentorInteractionsFixture.items[0],
              channel: "student_portal",
              id: 23,
              note: "Private planning context for the mentor record.",
              student_summary: "We agreed to revise the assessment this week.",
              visibility: "student_shared"
            },
            replayed: false
          },
          201
        )
      }
      if (path.endsWith("/interactions")) {
        interactionReads += 1
        return apiResponse(mentorInteractionsFixture)
      }
      return apiResponse(mentorStudentFixture)
    })
    render(<NightOwlApp />)

    expect(await screen.findByRole("heading", { level: 1, name: "Avery Johnson" })).toHaveFocus()
    fireEvent.change(screen.getByLabelText("Visibility"), { target: { value: "student_shared" } })
    fireEvent.change(screen.getByLabelText("Private mentor note"), {
      target: { value: "Private planning context for the mentor record." }
    })
    fireEvent.change(screen.getByLabelText("Student-visible summary"), {
      target: { value: "We agreed to revise the assessment this week." }
    })
    fireEvent.click(screen.getByRole("button", { name: "Record interaction" }))

    expect(await screen.findByText("Interaction recorded")).toBeVisible()
    expect(posted).toBe(true)
    expect(interactionReads).toBeGreaterThan(0)
  })

  it("shows only student-safe support history", async () => {
    window.history.replaceState({}, "", "/student/support")
    vi.mocked(fetch).mockImplementation(async (input) =>
      String(input) === "/api/v1/me"
        ? apiResponse(principals.student)
        : apiResponse(sharedSupportFixture)
    )
    render(<NightOwlApp />)

    expect(await screen.findByRole("heading", { level: 1, name: "Mentor support" })).toHaveFocus()
    expect(screen.getByText(/revise the recovery assessment/i)).toBeVisible()
    expect(screen.queryByText(/private mentor note/i)).not.toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Return to courses" })).toHaveAttribute(
      "href",
      "/student/courses"
    )
  })

  it("lets an administrator retry a failed event with an explicit reason", async () => {
    window.history.replaceState({}, "", "/admin/operations")
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const path = String(input)
      if (path === "/api/v1/me") return apiResponse(principals.admin)
      if (path.endsWith("/retry") && init?.method === "POST") {
        expect(JSON.parse(String(init.body))).toEqual({
          reason: "Provider recovery confirmed by the operations team."
        })
        return apiResponse({
          audit_id: 92,
          outbox: { ...platformHealthFixture.event_delivery.actionable[0], state: "published" },
          replayed: false
        })
      }
      return apiResponse(platformHealthFixture)
    })
    render(<NightOwlApp />)

    expect(await screen.findByRole("heading", { level: 1, name: "Integration operations" })).toHaveFocus()
    expect(screen.getByText("1 failed")).toBeVisible()
    fireEvent.change(screen.getByLabelText("Operational reason"), {
      target: { value: "Provider recovery confirmed by the operations team." }
    })
    fireEvent.click(screen.getByRole("button", { name: "Retry failed event" }))
    expect(await screen.findByText("Event published")).toBeVisible()
  })

  it("reports the persisted state when an administrator retry is not published", async () => {
    window.history.replaceState({}, "", "/admin/operations")
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const path = String(input)
      if (path === "/api/v1/me") return apiResponse(principals.admin)
      if (path.endsWith("/retry") && init?.method === "POST") {
        return apiResponse({
          audit_id: 93,
          outbox: platformHealthFixture.event_delivery.actionable[0],
          replayed: false
        })
      }
      return apiResponse(platformHealthFixture)
    })
    render(<NightOwlApp />)

    expect(
      await screen.findByRole("heading", { level: 1, name: "Integration operations" })
    ).toHaveFocus()
    fireEvent.change(screen.getByLabelText("Operational reason"), {
      target: { value: "Provider remains unavailable after the manual retry." }
    })
    fireEvent.click(screen.getByRole("button", { name: "Retry failed event" }))

    expect(await screen.findByText("Event remains failed")).toBeVisible()
    expect(screen.queryByText("Event published")).not.toBeInTheDocument()
  })

  it("searches immutable audit records by bounded identifiers", async () => {
    window.history.replaceState({}, "", "/admin/audit")
    const requests: string[] = []
    vi.mocked(fetch).mockImplementation(async (input) => {
      const path = String(input)
      requests.push(path)
      return path === "/api/v1/me" ? apiResponse(principals.admin) : apiResponse(auditFixture)
    })
    render(<NightOwlApp />)

    expect(await screen.findByRole("heading", { level: 1, name: "Audit trail" })).toHaveFocus()
    fireEvent.change(screen.getByLabelText("Search identifiers"), {
      target: { value: "m8-search-target" }
    })
    fireEvent.click(screen.getByRole("button", { name: "Search audit trail" }))

    await waitFor(() =>
      expect(requests.some((path) => path.includes("q=m8-search-target"))).toBe(true)
    )
    expect(screen.getByText("Recovered the failed integration event.")).toBeVisible()
  })
})
