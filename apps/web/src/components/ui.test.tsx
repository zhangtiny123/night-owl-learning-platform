import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Accordion,
  Alert,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Checkbox,
  Field,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ProgressBar,
  Radio,
  Select,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  StatusState,
  Stepper,
  statusStateKinds,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Toast,
  ToastViewport,
  designSystemFoundation,
  getContrastRatio,
  semanticToneContrastPairs,
  type SemanticTone
} from "./ui";
import { cssColorVariableNames, designSystemTokens, semanticToneTokens } from "@/design-system/tokens";

describe("UI component variants", () => {
  it("exposes a shared design system foundation for REQ-610", () => {
    expect(designSystemFoundation.tokenFamilies).toEqual([
      "color",
      "typography",
      "spacing",
      "radius",
      "shadow",
      "semanticTone"
    ]);
    expect(designSystemFoundation.colorTokenCount).toBe(Object.keys(designSystemTokens.color).length);
    expect(designSystemFoundation.semanticTones).toEqual(["neutral", "success", "warning", "danger", "info"]);
    expect(Object.keys(cssColorVariableNames)).toEqual(Object.keys(designSystemTokens.color));
    expect(semanticToneTokens.warning).toEqual({
      background: "warningMuted",
      foreground: "warning"
    });
    expect(designSystemFoundation.trace).toBe("REQ-610:design-system-foundation");
  });

  it("validates AA color contrast for all status badge and alert tones for REQ-590", () => {
    const semanticTones = Object.keys(semanticToneContrastPairs) as SemanticTone[];

    expect(semanticTones).toEqual(["neutral", "success", "warning", "danger", "info"]);

    for (const tone of semanticTones) {
      render(
        <div>
          <Badge tone={tone}>{tone} badge</Badge>
          <Alert aria-label={`${tone} alert`} tone={tone}>{tone} alert</Alert>
        </div>
      );

      const ratio = getContrastRatio(semanticToneContrastPairs[tone]);

      expect(ratio).toBeGreaterThanOrEqual(4.5);
      expect(screen.getByText(`${tone} badge`)).toHaveAttribute("data-tone", tone);
      expect(screen.getByRole(tone === "danger" ? "alert" : "status", { name: `${tone} alert` })).toHaveAttribute("data-tone", tone);
    }
  });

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
          <TabsContent value="ready">Ready queue</TabsContent>
        </Tabs>
      </div>
    );

    expect(screen.getByRole("button", { name: /resolve revision/i })).toHaveClass("bg-danger");
    expect(screen.getByText(/under review/i)).toHaveClass("bg-warning-muted");
    expect(screen.getByText(/under review/i)).toHaveAttribute("data-tone", "warning");
    expect(screen.getByRole("status", { name: /analytics degraded/i })).toHaveClass("border-warning/30");
    expect(screen.getByRole("status", { name: /analytics degraded/i })).toHaveAttribute("data-tone", "warning");
    expect(screen.getByRole("alert", { name: /dashboard could not load/i })).toHaveClass("border-danger/30");
    expect(screen.getByRole("tab", { name: /ready/i })).toHaveClass("data-[state=active]:bg-card");
  });

  it("exposes loading, empty, error, and success status states", () => {
    render(
      <div>
        <StatusState state="loading" title="Loading dashboard data" />
        <StatusState state="empty" title="No dashboard data" />
        <StatusState state="error" title="Dashboard failed" />
        <StatusState state="success" title="Dashboard loaded" />
      </div>
    );

    expect(statusStateKinds).toEqual(["loading", "empty", "error", "success"]);
    expect(screen.getByRole("status", { name: /loading dashboard data/i })).toHaveAttribute("data-state", "loading");
    expect(screen.getByRole("status", { name: /loading dashboard data/i })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading state")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /no dashboard data/i })).toHaveAttribute("data-state", "empty");
    expect(screen.getByText("Empty state")).toBeInTheDocument();
    expect(screen.getByRole("alert", { name: /dashboard failed/i })).toHaveAttribute("data-state", "error");
    expect(screen.getByRole("alert", { name: /dashboard failed/i })).toHaveAttribute("aria-live", "assertive");
    expect(screen.getByText("Error state")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /dashboard loaded/i })).toHaveAttribute("data-state", "success");
    expect(screen.getByText("Success state")).toBeInTheDocument();
  });

  it("sets accessible defaults for reusable actions and alerts", () => {
    render(
      <div>
        <Button>Open details</Button>
        <Button type="submit">Save details</Button>
        <Alert aria-label="Sync notice">Progress saved</Alert>
        <Alert aria-label="Sync failed" tone="danger">Progress could not be saved</Alert>
      </div>
    );

    expect(screen.getByRole("button", { name: /open details/i })).toHaveAttribute("type", "button");
    expect(screen.getByRole("button", { name: /save details/i })).toHaveAttribute("type", "submit");
    expect(screen.getByRole("status", { name: /sync notice/i })).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status", { name: /sync notice/i })).toHaveAttribute("aria-atomic", "true");
    expect(screen.getByRole("alert", { name: /sync failed/i })).toHaveAttribute("aria-live", "assertive");
    expect(screen.getByRole("alert", { name: /sync failed/i })).toHaveAttribute("aria-atomic", "true");
  });

  it("renders accessible form controls with labels, help text, and invalid state", () => {
    render(
      <form>
        <Field
          error="Audit comment is required"
          errorProps={{ id: "audit-comment-error" }}
          help="Use the administrative reason code shown in the audit record."
          helpProps={{ id: "audit-comment-help" }}
          label="Audit comment"
          labelProps={{ htmlFor: "audit-comment" }}
        >
          <Input
            aria-describedby="audit-comment-help audit-comment-error"
            aria-invalid="true"
            id="audit-comment"
            name="auditComment"
            placeholder="Summarize the change"
          />
        </Field>
        <Field label="Audit reason" labelProps={{ htmlFor: "audit-reason" }}>
          <Select id="audit-reason" name="auditReason">
            <option>Policy exception</option>
            <option>Student request</option>
          </Select>
        </Field>
        <Field label="Review notes" labelProps={{ htmlFor: "review-notes" }}>
          <Textarea id="review-notes" name="reviewNotes" />
        </Field>
        <Label className="flex items-center gap-2">
          <Checkbox name="verified" />
          Evidence verified
        </Label>
        <fieldset>
          <legend>Review result</legend>
          <Label className="flex items-center gap-2">
            <Radio name="result" value="approve" />
            Approve
          </Label>
        </fieldset>
      </form>
    );

    expect(screen.getByRole("textbox", { name: /audit comment/i })).toHaveClass("border-input");
    expect(screen.getByRole("textbox", { name: /audit comment/i })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Audit comment is required");
    expect(screen.getByRole("combobox", { name: /audit reason/i })).toHaveValue("Policy exception");
    expect(screen.getByRole("textbox", { name: /review notes/i })).toHaveClass("min-h-24");
    expect(screen.getByRole("checkbox", { name: /evidence verified/i })).toHaveAttribute("type", "checkbox");
    expect(screen.getByRole("radio", { name: /approve/i })).toHaveAttribute("type", "radio");
  });

  it("renders dismissible toast notifications with live-region semantics", () => {
    const dismissToast = vi.fn();

    render(
      <ToastViewport aria-label="Notifications">
        <Toast onDismiss={dismissToast} title="Audit view saved" tone="success">
          Saved filter confirmation
        </Toast>
        <Toast title="Audit save failed" tone="danger">
          Retry the action
        </Toast>
      </ToastViewport>
    );

    expect(screen.getByLabelText(/notifications/i)).toHaveClass("fixed");
    expect(screen.getByRole("status", { name: /audit view saved/i })).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status", { name: /audit view saved/i })).toHaveAttribute("data-tone", "success");
    expect(screen.getByRole("alert", { name: /audit save failed/i })).toHaveAttribute("aria-live", "assertive");

    fireEvent.click(screen.getByRole("button", { name: /dismiss notification/i }));
    expect(dismissToast).toHaveBeenCalledTimes(1);
  });

  it("wraps dialogs in accessible primitives", () => {
    render(
      <Dialog open>
        <DialogContent aria-describedby="primitive-dialog-description" aria-labelledby="primitive-dialog-title">
          <DialogTitle id="primitive-dialog-title">Primitive dialog</DialogTitle>
          <DialogDescription id="primitive-dialog-description">Dialog body</DialogDescription>
        </DialogContent>
      </Dialog>
    );

    expect(screen.getByRole("dialog", { name: /primitive dialog/i })).toBeInTheDocument();
  });

  it("wraps drawer sheets in accessible primitives", () => {
    render(
      <Sheet open>
        <SheetContent aria-describedby="primitive-sheet-description" aria-labelledby="primitive-sheet-title" side="right">
          <SheetTitle id="primitive-sheet-title">Primitive sheet</SheetTitle>
          <SheetDescription id="primitive-sheet-description">Sheet body</SheetDescription>
        </SheetContent>
      </Sheet>
    );

    expect(screen.getByRole("dialog", { name: /primitive sheet/i })).toHaveClass("right-0");
  });

  it("wraps dropdown menus, tabs, and popovers in accessible primitives", async () => {
    render(
      <div>
        <DropdownMenu modal={false} open>
          <DropdownMenuTrigger asChild>
            <Button>Open actions</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent aria-label="Action menu">
            <DropdownMenuItem>Review action</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tabs defaultValue="ready">
          <TabsList aria-label="Primitive tabs">
            <TabsTrigger value="ready">Ready</TabsTrigger>
          </TabsList>
          <TabsContent value="ready">Ready panel</TabsContent>
        </Tabs>
        <Popover>
          <PopoverTrigger popoverTarget="primitive-popover">More context</PopoverTrigger>
          <PopoverContent aria-label="More context" id="primitive-popover">Popover body</PopoverContent>
        </Popover>
      </div>
    );

    expect(screen.getByRole("button", { name: /open actions/i })).toHaveAttribute("aria-haspopup", "menu");
    expect(await screen.findByRole("menu", { name: /open actions/i })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /review action/i })).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: /primitive tabs/i })).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent(/ready panel/i);
    expect(screen.getByRole("button", { name: /more context/i })).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.getByRole("button", { name: /more context/i })).toHaveAttribute("aria-controls", "primitive-popover");
    expect(screen.getByRole("button", { name: /more context/i })).toHaveAttribute("popovertarget", "primitive-popover");
    expect(screen.getByRole("dialog", { name: /more context/i })).toHaveAttribute("popover", "auto");
  });

  it("exposes accessible tab triggers and panels", () => {
    render(
      <Tabs defaultValue="ready">
        <TabsList aria-label="Assessment queues">
          <TabsTrigger value="ready">Ready</TabsTrigger>
          <TabsTrigger value="submitted">Submitted</TabsTrigger>
        </TabsList>
        <TabsContent value="ready">Ready queue</TabsContent>
        <TabsContent value="submitted">Submitted queue</TabsContent>
      </Tabs>
    );

    expect(screen.getByRole("tab", { name: /ready/i })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: /submitted/i })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel")).toHaveTextContent(/ready queue/i);
  });

  it("renders an accessible accordion with controlled disclosure state", () => {
    render(
      <Accordion
        items={[
          { id: "summary", title: "Record summary", children: "Summary details" },
          { id: "workflow", title: "Workflow context", children: "Workflow details" }
        ]}
      />
    );

    const summaryTrigger = screen.getByRole("button", { name: /record summary/i });
    const workflowTrigger = screen.getByRole("button", { name: /workflow context/i });
    expect(summaryTrigger).toHaveAttribute("aria-expanded", "false");
    expect(summaryTrigger).toHaveAttribute("aria-controls");

    fireEvent.click(summaryTrigger);
    expect(summaryTrigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: /record summary/i })).toHaveTextContent("Summary details");

    fireEvent.click(workflowTrigger);
    expect(summaryTrigger).toHaveAttribute("aria-expanded", "false");
    expect(workflowTrigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: /workflow context/i })).toHaveTextContent("Workflow details");
  });

  it("moves focus between enabled accordion triggers with arrow keys", () => {
    render(
      <Accordion
        items={[
          { id: "first", title: "First panel", children: "First details" },
          { id: "second", title: "Second panel", children: "Second details" },
          { id: "disabled", title: "Disabled panel", children: "Disabled details", disabled: true }
        ]}
      />
    );

    const firstTrigger = screen.getByRole("button", { name: /first panel/i });
    const secondTrigger = screen.getByRole("button", { name: /second panel/i });
    firstTrigger.focus();
    fireEvent.keyDown(firstTrigger, { key: "ArrowDown" });
    expect(secondTrigger).toHaveFocus();
    fireEvent.keyDown(secondTrigger, { key: "ArrowDown" });
    expect(firstTrigger).toHaveFocus();
  });

  it("communicates progress state with non-color text and ARIA value text", () => {
    render(<ProgressBar value={42} label="Course progress" />);

    expect(screen.getByText("42%")).toBeInTheDocument();
    expect(screen.getByText("In progress")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: /course progress/i })).toHaveAttribute(
      "aria-valuetext",
      "42% in progress"
    );
  });

  it("renders an accessible stepper with current-step semantics", () => {
    render(
      <Stepper
        activeStepId="submit"
        label="Assessment submission progress"
        steps={[
          { id: "prepare", label: "Prepare files" },
          { id: "submit", label: "Submit assessment", description: "Upload package is under review." },
          { id: "review", label: "Evaluator review" },
          { id: "resolve", label: "Resolve issue", status: "error" }
        ]}
      />
    );

    expect(screen.getByRole("list", { name: /assessment submission progress/i })).toBeInTheDocument();
    expect(screen.getByText("Prepare files").closest("li")).toHaveAttribute("data-state", "complete");
    expect(screen.getByText("Submit assessment").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("Submit assessment").closest("li")).toHaveAttribute("data-state", "current");
    expect(screen.getByText("Evaluator review").closest("li")).toHaveAttribute("data-state", "upcoming");
    expect(screen.getByText("Resolve issue").closest("li")).toHaveAttribute("data-state", "error");
    expect(screen.getByText("Current step")).toBeInTheDocument();
    expect(screen.getByText("Needs attention")).toBeInTheDocument();
  });
});
