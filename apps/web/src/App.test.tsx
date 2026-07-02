import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders the role-aware shell and default student workspace", () => {
    render(<App />);

    expect(screen.getByRole("navigation", { name: /role-aware navigation/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^home$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /role assignments/i })).toHaveAttribute("href", "/admin");
    expect(screen.getByRole("link", { name: /feature flags/i })).toHaveAttribute("href", "/admin/feature-flags");
    expect(screen.getByRole("heading", { name: /assessment center/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /recent audit events/i })).toBeInTheDocument();
  });

  it("renders role management, feature flags, component states, and keyboard accessible tabs", async () => {
    render(<App />);

    expect(screen.getByRole("status", { name: /assessment blocker needs attention/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^admin$/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /role assignments/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /feature flags/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /assign role/i })).toBeInTheDocument();
    expect(screen.getByText(/adaptive-degree-plan/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^mentor$/i }));
    expect(await screen.findByRole("status", { name: /plan synced/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /loading recommendations/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /no pending artifacts/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /no evidence to upload/i })).toBeDisabled();
    expect(screen.getByRole("tab", { name: /ready/i })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: /submitted/i })).toBeEnabled();
  });
});
