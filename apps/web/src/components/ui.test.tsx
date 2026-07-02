import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert, Badge, Button, StatusState, Tabs, TabsList, TabsTrigger } from "./ui";

describe("UI component variants", () => {
  it("uses CVA-backed variants for component visual states", () => {
    render(
      <div>
        <Button variant="destructive">Resolve revision</Button>
        <Badge tone="warning">Under Review</Badge>
        <Alert aria-label="Analytics degraded" tone="warning">Analytics degraded</Alert>
        <StatusState state="error" title="Dashboard could not load" />
        <Tabs defaultValue="ready">
          <TabsList>
            <TabsTrigger value="ready">Ready</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    );

    expect(screen.getByRole("button", { name: /resolve revision/i })).toHaveClass("bg-danger");
    expect(screen.getByText(/under review/i)).toHaveClass("bg-warning-muted");
    expect(screen.getByRole("status", { name: /analytics degraded/i })).toHaveClass("border-warning/30");
    expect(screen.getByRole("alert", { name: /dashboard could not load/i })).toHaveClass("border-danger/30");
    expect(screen.getByRole("tab", { name: /ready/i })).toHaveClass("data-[state=active]:bg-card");
  });
});
