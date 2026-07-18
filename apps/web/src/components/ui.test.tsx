import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { Alert, Badge, Button, Field, Input, ProgressBar, Skeleton, StatusState } from "./ui"

describe("route-owned UI controls", () => {
  it("uses a safe default button type and exposes disabled state", () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>Save review</Button>)

    const button = screen.getByRole("button", { name: "Save review" })
    expect(button).toHaveAttribute("type", "button")
    expect(button).toBeDisabled()
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("connects field labels, help, and validation errors to native controls", () => {
    render(
      <Field
        error="A reason is required"
        errorProps={{ id: "reason-error" }}
        help="Do not include learner private data."
        helpProps={{ id: "reason-help" }}
        label="Retry reason"
        labelProps={{ htmlFor: "reason" }}
      >
        <Input aria-describedby="reason-help reason-error" aria-invalid id="reason" />
      </Field>
    )

    expect(screen.getByLabelText("Retry reason")).toHaveAttribute(
      "aria-describedby",
      "reason-help reason-error"
    )
    expect(screen.getByRole("alert")).toHaveTextContent("A reason is required")
  })

  it("uses compact tone metadata and appropriate live-region roles", () => {
    render(
      <>
        <Badge tone="warning">Needs review</Badge>
        <Alert tone="info">Provider status changed.</Alert>
        <Alert tone="danger">Submission failed.</Alert>
      </>
    )

    expect(screen.getByText("Needs review")).toHaveAttribute("data-tone", "warning")
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite")
    expect(screen.getByRole("alert")).toHaveAttribute("aria-live", "assertive")
  })

  it("normalizes progress and names its visible state", () => {
    const { rerender } = render(<ProgressBar label="Program completion" value={140} />)
    expect(screen.getByRole("progressbar", { name: "Program completion" })).toHaveAttribute(
      "aria-valuenow",
      "100"
    )
    expect(screen.getByText("Complete")).toBeVisible()

    rerender(<ProgressBar label="Program completion" value={-5} />)
    expect(screen.getByRole("progressbar", { name: "Program completion" })).toHaveAttribute(
      "aria-valuenow",
      "0"
    )
    expect(screen.getByText("Not started")).toBeVisible()
  })

  it("announces loading and error states without exposing decorative skeletons", () => {
    const { rerender } = render(
      <StatusState state="loading" title="Loading roster">
        <Skeleton data-testid="skeleton" />
      </StatusState>
    )
    expect(screen.getByRole("status", { name: "Loading roster" })).toHaveAttribute(
      "aria-busy",
      "true"
    )
    expect(screen.getByTestId("skeleton")).toHaveAttribute("aria-hidden", "true")

    rerender(<StatusState state="error" title="Roster unavailable" />)
    expect(screen.getByRole("alert", { name: "Roster unavailable" })).toBeVisible()
  })
})
