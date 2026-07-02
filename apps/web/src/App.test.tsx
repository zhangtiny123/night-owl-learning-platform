import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders the student dashboard and vertical slice work areas", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /assessment center/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /evaluator queue/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /recent audit events/i })).toBeInTheDocument();
  });

  it("renders reusable component states and keyboard accessible tabs", () => {
    render(<App />);

    expect(screen.getByRole("status", { name: /assessment blocker needs attention/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /plan synced/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /loading recommendations/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /no pending artifacts/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /no evidence to upload/i })).toBeDisabled();
    expect(screen.getByRole("tab", { name: /ready/i })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: /submitted/i })).toBeEnabled();
  });
});
