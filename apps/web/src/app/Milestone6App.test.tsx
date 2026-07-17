import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { SessionStore } from "@/auth/session"
import {
  assessmentListFixture,
  decidedEvaluationFixture,
  eligibleAttemptFixture,
  evaluationQueueFixture,
  evaluationSubmissionFixture,
  processingAttemptFixture,
  resultAttemptFixture
} from "@/test/milestone6Fixtures"
import { NightOwlApp } from "./NightOwlApp"

const student = {
  actor_id: "student:Avery",
  permissions: [],
  role: "student",
  subject: "student-subject"
}
const evaluator = {
  actor_id: "evaluator:Priya",
  permissions: [],
  role: "evaluator",
  subject: "evaluator-subject"
}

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

describe("Milestone 6 assessment and evaluation routes", () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    saveSession()
    vi.stubGlobal("fetch", vi.fn<typeof fetch>())
    vi.stubGlobal("scrollTo", vi.fn())
    vi.stubGlobal("crypto", { randomUUID: () => "14de2ca0-53f1-42a9-afd4-c9ec3fb29c41" })
  })

  afterEach(() => vi.unstubAllGlobals())

  it("shows owned assessments and opens the persisted attempt", async () => {
    window.history.replaceState({}, "", "/student/assessments")
    vi.mocked(fetch).mockImplementation(async (input) =>
      String(input) === "/api/v1/me" ? apiResponse(student) : apiResponse(assessmentListFixture)
    )
    render(<NightOwlApp />)

    expect(
      await screen.findByRole(
        "heading",
        { level: 3, name: "D567 · Seed Data Validation Check" },
        { timeout: 4_000 }
      )
    ).toBeVisible()
    expect(screen.getByRole("heading", { level: 1, name: "Assessments" })).toHaveFocus()
    fireEvent.click(screen.getByRole("link", { name: /open assessment/i }))
    await waitFor(() => expect(window.location.pathname).toBe("/student/assessments/41"))
  })

  it("starts a new attempt without hiding the prior terminal result", async () => {
    window.history.replaceState({}, "", "/student/assessments")
    const completedAssessments = {
      ...assessmentListFixture,
      items: assessmentListFixture.items.map((assessment) => ({
        ...assessment,
        latest_attempt: { attempt_number: 1, id: 41, state: "passed" }
      }))
    }
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const path = String(input)
      if (path === "/api/v1/me") return apiResponse(student)
      if (init?.method === "POST") {
        return apiResponse(
          { assessment_id: 31, attempt_number: 2, id: 42, state: "in_progress" },
          201
        )
      }
      return apiResponse(completedAssessments)
    })
    render(<NightOwlApp />)

    expect(await screen.findByRole("link", { name: "View result" })).toHaveAttribute(
      "href",
      "/student/assessments/41/result"
    )
    fireEvent.click(screen.getByRole("button", { name: "Start new attempt" }))
    await waitFor(() => expect(window.location.pathname).toBe("/student/assessments/42"))
  })

  it("validates and submits evidence with an idempotency key", async () => {
    window.history.replaceState({}, "", "/student/assessments/41")
    let attemptReads = 0
    let submissionRequests = 0
    const idempotencyKeys: string[] = []
    vi.stubGlobal("crypto", {
      randomUUID: vi
        .fn()
        .mockReturnValueOnce("14de2ca0-53f1-42a9-afd4-c9ec3fb29c41")
        .mockReturnValueOnce("24de2ca0-53f1-42a9-afd4-c9ec3fb29c42")
    })
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockImplementation(async (input, init) => {
      const path = String(input)
      if (path === "/api/v1/me") return apiResponse(student)
      if (path.endsWith("/submissions")) {
        expect(init?.method).toBe("POST")
        idempotencyKeys.push(String(new Headers(init?.headers).get("Idempotency-Key")))
        expect(init?.body).toBeInstanceOf(FormData)
        submissionRequests += 1
        if (submissionRequests <= 2) {
          return apiResponse({ message: "Temporary failure" }, 503)
        }
        return apiResponse(
          {
            artifact_ids: [processingAttemptFixture.latest_submission?.artifacts[0].id],
            attempt_id: 41,
            id: 51,
            processing_state: "pending",
            state: "submitted",
            submitted_at: "2026-07-17T18:00:00Z"
          },
          202
        )
      }
      attemptReads += 1
      return apiResponse(attemptReads === 1 ? eligibleAttemptFixture : processingAttemptFixture)
    })
    render(<NightOwlApp />)

    const input = await screen.findByLabelText("Evidence files", {}, { timeout: 4_000 })
    const file = new File(["trustworthy evidence"], "evidence.txt", { type: "text/plain" })
    fireEvent.change(input, { target: { files: [file] } })
    fireEvent.click(screen.getByRole("button", { name: "Submit evidence" }))
    expect(
      await screen.findByText(
        "The evidence was not accepted. Check the files and try again.",
        {},
        { timeout: 4_000 }
      )
    ).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Submit evidence" }))

    expect(await screen.findByRole("heading", { name: "Submission status" })).toBeVisible()
    expect(screen.getByText("evidence.txt")).toBeVisible()
    expect(idempotencyKeys).toHaveLength(3)
    expect(idempotencyKeys[0]).toMatch(/^student-submit-/)
    expect(new Set(idempotencyKeys)).toEqual(new Set([idempotencyKeys[0]]))
  })

  it("shows the persisted result, feedback, mastery outcome, and notification state", async () => {
    window.history.replaceState({}, "", "/student/assessments/41/result")
    vi.mocked(fetch).mockImplementation(async (input) =>
      String(input) === "/api/v1/me" ? apiResponse(student) : apiResponse(resultAttemptFixture)
    )
    render(<NightOwlApp />)

    expect(
      await screen.findByRole("heading", { level: 1, name: "Seed Data Validation Check" })
    ).toHaveFocus()
    expect(screen.getByText("94.00%")).toBeVisible()
    expect(screen.getByText("Demonstrated")).toBeVisible()
    expect(screen.getByText("Delivered")).toBeVisible()
    expect(screen.getByText(/clearly demonstrates/)).toBeVisible()
  })

  it("keeps the evaluator queue role-scoped and links only operational submissions", async () => {
    window.history.replaceState({}, "", "/evaluator")
    vi.mocked(fetch).mockImplementation(async (input) =>
      String(input) === "/api/v1/me" ? apiResponse(evaluator) : apiResponse(evaluationQueueFixture)
    )
    render(<NightOwlApp />)

    const reviewLink = await screen.findByRole(
      "link",
      { name: /review evidence/i },
      { timeout: 4_000 }
    )
    expect(screen.getByRole("heading", { level: 1, name: "Evaluation queue" })).toHaveFocus()
    const navigation = screen.getAllByRole("navigation", { name: "Evaluator workspace" })[0]
    expect(within(navigation).getByRole("link", { name: "Evaluation queue" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(reviewLink).toHaveAttribute("href", "/evaluator/submissions/51")
  })

  it("records every rubric dimension once and renders the final decision", async () => {
    window.history.replaceState({}, "", "/evaluator/submissions/51")
    let detailReads = 0
    let decisionRequests = 0
    const idempotencyKeys: string[] = []
    vi.stubGlobal("crypto", {
      randomUUID: vi
        .fn()
        .mockReturnValueOnce("34de2ca0-53f1-42a9-afd4-c9ec3fb29c43")
        .mockReturnValueOnce("44de2ca0-53f1-42a9-afd4-c9ec3fb29c44")
    })
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockImplementation(async (input, init) => {
      const path = String(input)
      if (path === "/api/v1/me") return apiResponse(evaluator)
      if (path.endsWith("/decision")) {
        idempotencyKeys.push(String(new Headers(init?.headers).get("Idempotency-Key")))
        expect(JSON.parse(String(init?.body))).toMatchObject({
          outcome: "passed",
          rubric: [{ key: "evidence-quality", status: "met" }]
        })
        decisionRequests += 1
        if (decisionRequests <= 2) {
          return apiResponse({ message: "Temporary failure" }, 503)
        }
        return apiResponse(
          {
            decided_at: "2026-07-17T18:15:00Z",
            evidence_id: 61,
            feedback: "The submitted evidence meets the complete rubric.",
            id: 71,
            normalized_score: "91.00",
            notification_state: "delivered",
            outcome: "passed"
          },
          201
        )
      }
      detailReads += 1
      return apiResponse(detailReads === 1 ? evaluationSubmissionFixture : decidedEvaluationFixture)
    })
    render(<NightOwlApp />)

    fireEvent.change(await screen.findByLabelText("Evidence quality"), { target: { value: "met" } })
    fireEvent.change(screen.getByLabelText("Evaluator feedback"), {
      target: { value: "The submitted evidence meets the complete rubric." }
    })
    fireEvent.click(screen.getByRole("button", { name: "Record decision" }))
    expect(
      await screen.findByText(
        "The decision was not recorded. Review the rubric and try again.",
        {},
        { timeout: 4_000 }
      )
    ).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Record decision" }))

    expect(await screen.findByRole("heading", { name: "Decision recorded" })).toBeVisible()
    expect(screen.getByText(/91.00%/)).toBeVisible()
    expect(idempotencyKeys).toHaveLength(3)
    expect(idempotencyKeys[0]).toMatch(/^evaluator-decision-/)
    expect(new Set(idempotencyKeys)).toEqual(new Set([idempotencyKeys[0]]))
  })
})
