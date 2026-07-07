import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  CSSProperties,
  ElementRef,
  HTMLAttributes,
  InputHTMLAttributes,
  KeyboardEvent,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes
} from "react";
import { forwardRef, useId, useState } from "react";
import { designSystemTokens, semanticToneTokens } from "@/design-system/tokens";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "border border-border bg-card text-foreground hover:bg-muted",
        ghost: "text-foreground hover:bg-muted",
        destructive: "bg-danger text-danger-foreground hover:bg-danger/90"
      }
    },
    defaultVariants: {
      variant: "primary"
    }
  }
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, type = "button", variant, ...props }, ref) => {
  return (
    <button
      className={cn(buttonVariants({ variant, className }))}
      ref={ref}
      type={type}
      {...props}
    />
  );
});
Button.displayName = "Button";

export const Card = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(({ className, ...props }, ref) => {
  return <section className={cn("rounded-lg border border-border bg-card p-5 shadow-soft", className)} ref={ref} {...props} />;
});
Card.displayName = "Card";

export const Panel = Card;

export const Label = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(({ className, ...props }, ref) => (
  // eslint-disable-next-line jsx-a11y/label-has-associated-control
  <label className={cn("text-sm font-semibold text-foreground", className)} ref={ref} {...props} />
));
Label.displayName = "Label";

const formControlBaseClasses =
  "min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/20";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, type = "text", ...props }, ref) => (
  <input className={cn(formControlBaseClasses, className)} ref={ref} type={type} {...props} />
));
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea className={cn(formControlBaseClasses, "min-h-24 resize-y", className)} ref={ref} {...props} />
));
Textarea.displayName = "Textarea";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className, ...props }, ref) => (
  <select className={cn(formControlBaseClasses, "appearance-auto", className)} ref={ref} {...props} />
));
Select.displayName = "Select";

export const Checkbox = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(({ className, ...props }, ref) => (
  <input
    className={cn("h-4 w-4 rounded border-input text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className)}
    ref={ref}
    type="checkbox"
    {...props}
  />
));
Checkbox.displayName = "Checkbox";

export const Radio = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(({ className, ...props }, ref) => (
  <input
    className={cn("h-4 w-4 border-input text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className)}
    ref={ref}
    type="radio"
    {...props}
  />
));
Radio.displayName = "Radio";

export function Field({
  children,
  className,
  error,
  errorProps,
  help,
  helpProps,
  label,
  labelProps
}: {
  children: ReactNode;
  className?: string;
  error?: ReactNode;
  errorProps?: HTMLAttributes<HTMLParagraphElement>;
  help?: ReactNode;
  helpProps?: HTMLAttributes<HTMLParagraphElement>;
  label: ReactNode;
  labelProps?: LabelHTMLAttributes<HTMLLabelElement>;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label {...labelProps}>{label}</Label>
      {children}
      {help ? <p className={cn("text-sm text-muted-foreground", helpProps?.className)} {...helpProps}>{help}</p> : null}
      {error ? (
        <p className={cn("text-sm font-medium text-danger", errorProps?.className)} role="alert" {...errorProps}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

const badgeVariants = cva("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", {
  variants: {
    tone: {
      neutral: "bg-muted text-muted-foreground",
      success: "bg-success-muted text-success",
      warning: "bg-warning-muted text-warning",
      danger: "bg-danger-muted text-danger",
      info: "bg-info-muted text-info"
    }
  },
  defaultVariants: {
    tone: "neutral"
  }
});

export type SemanticTone = "neutral" | "success" | "warning" | "danger" | "info";

export type ContrastTokenPair = {
  background: string;
  foreground: string;
};

const toHslToken = (value: string) => `hsl(${value})`;

export const semanticToneContrastPairs: Record<SemanticTone, ContrastTokenPair> = {
  neutral: {
    background: toHslToken(designSystemTokens.color[semanticToneTokens.neutral.background]),
    foreground: toHslToken(designSystemTokens.color[semanticToneTokens.neutral.foreground])
  },
  success: {
    background: toHslToken(designSystemTokens.color[semanticToneTokens.success.background]),
    foreground: toHslToken(designSystemTokens.color[semanticToneTokens.success.foreground])
  },
  warning: {
    background: toHslToken(designSystemTokens.color[semanticToneTokens.warning.background]),
    foreground: toHslToken(designSystemTokens.color[semanticToneTokens.warning.foreground])
  },
  danger: {
    background: toHslToken(designSystemTokens.color[semanticToneTokens.danger.background]),
    foreground: toHslToken(designSystemTokens.color[semanticToneTokens.danger.foreground])
  },
  info: {
    background: toHslToken(designSystemTokens.color[semanticToneTokens.info.background]),
    foreground: toHslToken(designSystemTokens.color[semanticToneTokens.info.foreground])
  }
};

export const designSystemFoundation = {
  tokenFamilies: ["color", "typography", "spacing", "radius", "shadow", "semanticTone"] as const,
  colorTokenCount: Object.keys(designSystemTokens.color).length,
  semanticTones: Object.keys(semanticToneTokens) as SemanticTone[],
  cssVariableContract: "CSS variables in styles.css are consumed by Tailwind theme tokens and shared UI components",
  trace: "REQ-610:design-system-foundation"
} as const;

const parseHslToken = (token: string) => {
  const match = /^hsl\((\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%\)$/.exec(token);

  if (!match) {
    throw new Error(`Unsupported HSL token: ${token}`);
  }

  return {
    hue: Number(match[1]),
    saturation: Number(match[2]) / 100,
    lightness: Number(match[3]) / 100
  };
};

const hslToRgb = (token: string) => {
  const { hue, saturation, lightness } = parseHslToken(token);
  const chroma = (1 - Math.abs((2 * lightness) - 1)) * saturation;
  const intermediate = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const match = lightness - (chroma / 2);
  const [red, green, blue] =
    hue < 60 ? [chroma, intermediate, 0] :
    hue < 120 ? [intermediate, chroma, 0] :
    hue < 180 ? [0, chroma, intermediate] :
    hue < 240 ? [0, intermediate, chroma] :
    hue < 300 ? [intermediate, 0, chroma] :
      [chroma, 0, intermediate];

  return [red + match, green + match, blue + match].map((channel) => Math.round(channel * 255));
};

const relativeLuminance = ([red, green, blue]: number[]) => {
  return [red, green, blue]
    .map((channel) => {
      const normalized = channel / 255;

      return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
    })
    .reduce((total, channel, index) => total + (channel * [0.2126, 0.7152, 0.0722][index]), 0);
};

export function getContrastRatio({ background, foreground }: ContrastTokenPair) {
  const foregroundLuminance = relativeLuminance(hslToRgb(foreground));
  const backgroundLuminance = relativeLuminance(hslToRgb(background));
  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);

  return (lighter + 0.05) / (darker + 0.05);
}

export function Badge({
  children,
  className,
  tone,
  ...props
}: {
  children: ReactNode;
  className?: string;
} & HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  const resolvedTone = (tone ?? "neutral") as SemanticTone;

  return (
    <span className={cn(badgeVariants({ tone: resolvedTone, className }))} data-tone={resolvedTone} {...props}>
      {children}
    </span>
  );
}

const alertVariants = cva("rounded-lg border p-4 text-sm", {
  variants: {
    tone: {
      neutral: "border-border bg-card text-foreground",
      success: "border-success/30 bg-success-muted text-success",
      warning: "border-warning/30 bg-warning-muted text-warning",
      danger: "border-danger/30 bg-danger-muted text-danger",
      info: "border-info/30 bg-info-muted text-info"
    }
  },
  defaultVariants: {
    tone: "neutral"
  }
});

export function Alert({
  children,
  className,
  role,
  tone,
  ...props
}: HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>) {
  const resolvedTone = (tone ?? "neutral") as SemanticTone;
  const alertRole = role ?? (resolvedTone === "danger" ? "alert" : "status");
  const liveMode = alertRole === "alert" ? "assertive" : "polite";

  return (
    <div
      aria-atomic={props["aria-atomic"] ?? "true"}
      aria-live={props["aria-live"] ?? liveMode}
      className={cn(alertVariants({ tone: resolvedTone, className }))}
      data-tone={resolvedTone}
      role={alertRole}
      {...props}
    >
      {children}
    </div>
  );
}

const toastVariants = cva("rounded-lg border bg-card p-4 text-sm shadow-soft", {
  variants: {
    tone: {
      neutral: "border-border text-foreground",
      success: "border-success/30 text-success",
      warning: "border-warning/30 text-warning",
      danger: "border-danger/30 text-danger",
      info: "border-info/30 text-info"
    }
  },
  defaultVariants: {
    tone: "neutral"
  }
});

export const ToastViewport = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div
    className={cn("fixed bottom-4 right-4 z-50 grid w-[min(24rem,calc(100vw-2rem))] gap-2", className)}
    ref={ref}
    {...props}
  />
));
ToastViewport.displayName = "ToastViewport";

export function Toast({
  action,
  children,
  className,
  dismissLabel = "Dismiss notification",
  onDismiss,
  role,
  title,
  tone,
  ...props
}: HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof toastVariants> & {
    action?: ReactNode;
    dismissLabel?: string;
    onDismiss?: () => void;
    title: string;
  }) {
  const resolvedTone = (tone ?? "neutral") as SemanticTone;
  const toastRole = role ?? (resolvedTone === "danger" ? "alert" : "status");
  const liveMode = toastRole === "alert" ? "assertive" : "polite";

  return (
    <div
      aria-atomic={props["aria-atomic"] ?? "true"}
      aria-label={props["aria-label"] ?? title}
      aria-live={props["aria-live"] ?? liveMode}
      className={cn(toastVariants({ tone: resolvedTone, className }))}
      data-tone={resolvedTone}
      role={toastRole}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-foreground">{title}</p>
          {children ? <div className="mt-1 text-muted-foreground">{children}</div> : null}
        </div>
        {onDismiss ? (
          <button
            aria-label={dismissLabel}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={onDismiss}
            type="button"
          >
            <span aria-hidden="true">x</span>
          </button>
        ) : null}
      </div>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const normalizedValue = Math.max(0, Math.min(100, value));
  const progressState = normalizedValue === 0 ? "Not started" : normalizedValue === 100 ? "Complete" : "In progress";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="flex items-center gap-2 font-semibold">
          <span>{normalizedValue}%</span>
          <span className="rounded-full border border-border px-2 py-0.5 text-xs font-semibold text-muted-foreground">
            {progressState}
          </span>
        </span>
      </div>
      <ProgressPrimitive.Root
        aria-label={label}
        aria-valuetext={`${normalizedValue}% ${progressState.toLowerCase()}`}
        className="relative h-2 overflow-hidden rounded-full bg-muted"
        value={normalizedValue}
      >
        <ProgressPrimitive.Indicator
          className="h-full rounded-full bg-primary transition-transform"
          style={{ transform: `translateX(-${100 - normalizedValue}%)` }}
        />
      </ProgressPrimitive.Root>
    </div>
  );
}

export type StepperStepStatus = "complete" | "current" | "upcoming" | "error";

export type StepperStep = {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  status?: StepperStepStatus;
};

const stepperStateClasses: Record<StepperStepStatus, { marker: string; connector: string; label: string }> = {
  complete: {
    marker: "border-success bg-success text-success-foreground",
    connector: "bg-success",
    label: "text-foreground"
  },
  current: {
    marker: "border-primary bg-primary text-primary-foreground",
    connector: "bg-border",
    label: "text-foreground"
  },
  upcoming: {
    marker: "border-border bg-card text-muted-foreground",
    connector: "bg-border",
    label: "text-muted-foreground"
  },
  error: {
    marker: "border-danger bg-danger text-danger-foreground",
    connector: "bg-danger",
    label: "text-foreground"
  }
};

const stepperStatusLabels: Record<StepperStepStatus, string> = {
  complete: "Complete",
  current: "Current step",
  upcoming: "Not started",
  error: "Needs attention"
};

export function Stepper({
  activeStepId,
  className,
  label = "Workflow progress",
  steps,
  ...props
}: HTMLAttributes<HTMLOListElement> & {
  activeStepId?: string;
  label?: string;
  steps: StepperStep[];
}) {
  const activeStepIndex = activeStepId ? steps.findIndex((step) => step.id === activeStepId) : -1;
  const currentStepIndex = activeStepIndex >= 0
    ? activeStepIndex
    : Math.max(0, steps.findIndex((step) => step.status === "current"));

  const getStepStatus = (step: StepperStep, index: number): StepperStepStatus => {
    if (step.status) {
      return step.status;
    }

    if (index < currentStepIndex) {
      return "complete";
    }

    return index === currentStepIndex ? "current" : "upcoming";
  };

  return (
    <ol aria-label={label} className={cn("grid gap-4 md:grid-cols-[repeat(var(--step-count),minmax(0,1fr))]", className)} style={{ "--step-count": steps.length } as CSSProperties} {...props}>
      {steps.map((step, index) => {
        const status = getStepStatus(step, index);
        const isCurrent = status === "current";
        const stateClasses = stepperStateClasses[status];

        return (
          <li
            aria-current={isCurrent ? "step" : undefined}
            className="relative grid gap-2 md:pr-4"
            data-state={status}
            key={step.id}
          >
            {index < steps.length - 1 ? (
              <span className={cn("absolute left-5 top-5 hidden h-0.5 w-[calc(100%-1.5rem)] md:block", stateClasses.connector)} aria-hidden="true" />
            ) : null}
            <div className="relative z-10 flex items-start gap-3">
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold", stateClasses.marker)}>
                <span aria-hidden="true">{index + 1}</span>
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {stepperStatusLabels[status]}
                </span>
                <span className={cn("block text-sm font-semibold", stateClasses.label)}>{step.label}</span>
                {step.description ? <span className="mt-1 block text-sm text-muted-foreground">{step.description}</span> : null}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} aria-hidden="true" {...props} />;
}

const stateVariants = cva("rounded-lg border p-5", {
  variants: {
    state: {
      empty: "border-dashed border-border bg-card",
      loading: "border-border bg-card",
      error: "border-danger/30 bg-danger-muted",
      success: "border-success/30 bg-success-muted"
    }
  },
  defaultVariants: {
    state: "empty"
  }
});

export const statusStateKinds = ["loading", "empty", "error", "success"] as const;
export type StatusStateKind = (typeof statusStateKinds)[number];

const statusStateCueLabels: Record<StatusStateKind, string> = {
  loading: "Loading state",
  empty: "Empty state",
  error: "Error state",
  success: "Success state"
};

export function StatusState({
  action,
  children,
  className,
  state = "empty",
  title,
  ...props
}: HTMLAttributes<HTMLDivElement> &
  Omit<VariantProps<typeof stateVariants>, "state"> & {
    action?: ReactNode;
    state?: StatusStateKind;
    title: string;
  }) {
  const statusRole = props.role ?? (state === "error" ? "alert" : "status");
  const liveMode = statusRole === "alert" ? "assertive" : "polite";

  return (
    <div
      aria-atomic={props["aria-atomic"] ?? "true"}
      aria-busy={props["aria-busy"] ?? (state === "loading" ? "true" : undefined)}
      aria-label={props["aria-label"] ?? title}
      aria-live={props["aria-live"] ?? liveMode}
      className={cn(stateVariants({ state, className }))}
      data-state={state}
      role={statusRole}
      {...props}
    >
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {statusStateCueLabels[state]}
      </p>
      <p className="font-semibold text-foreground">{title}</p>
      {children ? <div className="mt-1 text-sm text-muted-foreground">{children}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogPortal = DialogPrimitive.Portal;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export const DialogOverlay = forwardRef<
  ElementRef<typeof DialogPrimitive.Overlay>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    className={cn("fixed inset-0 z-30 bg-foreground/40", className)}
    ref={ref}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

export const DialogContent = forwardRef<
  ElementRef<typeof DialogPrimitive.Content>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Content
    className={cn("fixed z-40 bg-card shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
    ref={ref}
    {...props}
  />
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetPortal = DialogPrimitive.Portal;
export const SheetClose = DialogPrimitive.Close;
export const SheetTitle = DialogPrimitive.Title;
export const SheetDescription = DialogPrimitive.Description;
export const SheetOverlay = DialogOverlay;

type SheetSide = "top" | "right" | "bottom" | "left";

const sheetSideClasses: Record<SheetSide, string> = {
  top: "inset-x-0 top-0 max-h-[85dvh] rounded-b-lg border-b",
  right: "inset-y-0 right-0 h-dvh w-[min(92vw,28rem)] border-l",
  bottom: "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-lg border-t",
  left: "inset-y-0 left-0 h-dvh w-[min(92vw,28rem)] border-r"
};

export const SheetContent = forwardRef<
  ElementRef<typeof DialogPrimitive.Content>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { side?: SheetSide }
>(({ className, side = "right", ...props }, ref) => (
  <DialogPrimitive.Content
    className={cn(
      "fixed z-40 overflow-y-auto border-border bg-card p-5 shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      sheetSideClasses[side],
      className
    )}
    ref={ref}
    {...props}
  />
));
SheetContent.displayName = "SheetContent";

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuGroup = DropdownMenuPrimitive.Group;
export const DropdownMenuPortal = DropdownMenuPrimitive.Portal;

export const DropdownMenuContent = forwardRef<
  ElementRef<typeof DropdownMenuPrimitive.Content>,
  ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, onKeyDown, sideOffset = 8, ...props }, ref) => {
  const handleKeyDown = (event: KeyboardEvent<ElementRef<typeof DropdownMenuPrimitive.Content>>) => {
    onKeyDown?.(event);

    if (event.defaultPrevented || !["ArrowDown", "ArrowUp"].includes(event.key)) {
      return;
    }

    const menuItems = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"]):not([data-disabled])')
    );
    const currentIndex = menuItems.findIndex((item) => item === document.activeElement);

    if (currentIndex === -1 || menuItems.length < 2) {
      return;
    }

    const direction = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = (currentIndex + direction + menuItems.length) % menuItems.length;
    event.preventDefault();
    menuItems[nextIndex].focus();
  };

  return (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      className={cn("z-50 min-w-56 rounded-md border border-border bg-card p-1 text-sm shadow-soft focus-visible:outline-none", className)}
      onKeyDown={handleKeyDown}
      ref={ref}
      sideOffset={sideOffset}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
  );
});
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

export const DropdownMenuItem = forwardRef<
  ElementRef<typeof DropdownMenuPrimitive.Item>,
  ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    className={cn("flex cursor-default select-none items-center gap-2 rounded-sm px-3 py-2 text-sm outline-none focus:bg-muted focus:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className)}
    ref={ref}
    {...props}
  />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

export const DropdownMenuLabel = forwardRef<
  ElementRef<typeof DropdownMenuPrimitive.Label>,
  ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    className={cn("px-3 py-2 text-xs font-semibold text-muted-foreground", className)}
    ref={ref}
    {...props}
  />
));
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

export const DropdownMenuSeparator = forwardRef<
  ElementRef<typeof DropdownMenuPrimitive.Separator>,
  ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator className={cn("my-1 h-px bg-border", className)} ref={ref} {...props} />
));
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

export const Tabs = TabsPrimitive.Root;

export const TabsList = forwardRef<
  ElementRef<typeof TabsPrimitive.List>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    className={cn("inline-flex rounded-md bg-muted p-1 text-sm", className)}
    ref={ref}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const tabsTriggerVariants = cva(
  "rounded-sm px-3 py-1.5 font-semibold text-muted-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      state: {
        interactive: "data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
      }
    },
    defaultVariants: {
      state: "interactive"
    }
  }
);

export const TabsTrigger = forwardRef<
  ElementRef<typeof TabsPrimitive.Trigger>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    className={cn(tabsTriggerVariants({ className }))}
    ref={ref}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

export const TabsContent = forwardRef<
  ElementRef<typeof TabsPrimitive.Content>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    className={cn("mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
    ref={ref}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export type AccordionItemData = {
  id: string;
  title: ReactNode;
  children: ReactNode;
  disabled?: boolean;
};

export function Accordion({
  allowMultiple = false,
  className,
  defaultOpenItemIds = [],
  items,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  allowMultiple?: boolean;
  defaultOpenItemIds?: string[];
  items: AccordionItemData[];
}) {
  const instanceId = useId();
  const [openItemIds, setOpenItemIds] = useState(() => new Set(defaultOpenItemIds));

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      return;
    }

    const triggers = Array.from(
      event.currentTarget
        .closest("[data-accordion-root]")
        ?.querySelectorAll<HTMLButtonElement>("[data-accordion-trigger]:not(:disabled)") ?? []
    );
    const currentIndex = triggers.findIndex((trigger) => trigger === event.currentTarget);

    if (currentIndex === -1 || triggers.length < 2) {
      return;
    }

    event.preventDefault();
    const nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? triggers.length - 1
          : (currentIndex + (event.key === "ArrowDown" ? 1 : -1) + triggers.length) % triggers.length;
    triggers[nextIndex].focus();
  };

  const toggleItem = (itemId: string) => {
    setOpenItemIds((currentOpenItemIds) => {
      const nextOpenItemIds = new Set(allowMultiple ? currentOpenItemIds : []);

      if (currentOpenItemIds.has(itemId)) {
        nextOpenItemIds.delete(itemId);
      } else {
        nextOpenItemIds.add(itemId);
      }

      return nextOpenItemIds;
    });
  };

  return (
    <div className={cn("divide-y divide-border rounded-md border border-border bg-card", className)} data-accordion-root {...props}>
      {items.map((item) => {
        const isOpen = openItemIds.has(item.id);
        const triggerId = `${instanceId}-${item.id}-trigger`;
        const contentId = `${instanceId}-${item.id}-content`;

        return (
          <div key={item.id}>
            <h3>
              <button
                aria-controls={contentId}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                data-accordion-trigger
                disabled={item.disabled}
                id={triggerId}
                onClick={() => toggleItem(item.id)}
                onKeyDown={handleTriggerKeyDown}
                type="button"
              >
                <span>{item.title}</span>
                <span className="text-xs text-muted-foreground" aria-hidden="true">
                  {isOpen ? "Hide" : "Show"}
                </span>
              </button>
            </h3>
            <div
              aria-labelledby={triggerId}
              className="px-4 pb-4 pt-1 text-sm text-muted-foreground"
              hidden={!isOpen}
              id={contentId}
              role="region"
            >
              {item.children}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export const Popover = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div className={cn("relative inline-block", className)} ref={ref} {...props} />
));
Popover.displayName = "Popover";

export const PopoverTrigger = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { popoverTarget: string }
>(({ className, popoverTarget, type = "button", ...props }, ref) => (
  <button
    aria-controls={props["aria-controls"] ?? popoverTarget}
    aria-haspopup="dialog"
    className={cn(buttonVariants({ variant: "secondary", className }))}
    ref={ref}
    type={type}
    {...({ popovertarget: popoverTarget } as { popovertarget: string })}
    {...props}
  />
));
PopoverTrigger.displayName = "PopoverTrigger";

export const PopoverContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement> & { id: string; popover?: "auto" | "manual" }
>(({ className, popover = "auto", ...props }, ref) => (
  <div
    className={cn("absolute right-0 z-50 mt-2 hidden w-72 rounded-md border border-border bg-card p-4 text-sm shadow-soft open:block", className)}
    ref={ref}
    role="dialog"
    {...({ popover } as { popover: "auto" | "manual" })}
    {...props}
  />
));
PopoverContent.displayName = "PopoverContent";
