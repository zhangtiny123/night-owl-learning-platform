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
});
