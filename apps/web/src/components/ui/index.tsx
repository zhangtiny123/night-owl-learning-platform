import * as ProgressPrimitive from "@radix-ui/react-progress"
import { cva, type VariantProps } from "class-variance-authority"
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes
} from "react"
import { forwardRef } from "react"
import { cn } from "@/lib/utils"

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
    defaultVariants: { variant: "primary" }
  }
)

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, type = "button", variant, ...props }, ref) => (
    <button className={cn(buttonVariants({ variant, className }))} ref={ref} type={type} {...props} />
  )
)
Button.displayName = "Button"

const Label = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    // eslint-disable-next-line jsx-a11y/label-has-associated-control
    <label className={cn("text-sm font-semibold text-foreground", className)} ref={ref} {...props} />
  )
)
Label.displayName = "Label"

const formControlClasses =
  "min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/20"

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input className={cn(formControlClasses, className)} ref={ref} type={type} {...props} />
  )
)
Input.displayName = "Input"

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea className={cn(formControlClasses, "min-h-24 resize-y", className)} ref={ref} {...props} />
  )
)
Textarea.displayName = "Textarea"

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select className={cn(formControlClasses, "appearance-auto", className)} ref={ref} {...props} />
  )
)
Select.displayName = "Select"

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
  children: ReactNode
  className?: string
  error?: ReactNode
  errorProps?: HTMLAttributes<HTMLParagraphElement>
  help?: ReactNode
  helpProps?: HTMLAttributes<HTMLParagraphElement>
  label: ReactNode
  labelProps?: LabelHTMLAttributes<HTMLLabelElement>
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label {...labelProps}>{label}</Label>
      {children}
      {help ? (
        <p {...helpProps} className={cn("text-sm text-muted-foreground", helpProps?.className)}>
          {help}
        </p>
      ) : null}
      {error ? (
        <p
          {...errorProps}
          className={cn("text-sm font-medium text-danger", errorProps?.className)}
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}

export type SemanticTone = "neutral" | "success" | "warning" | "danger" | "info"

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
  defaultVariants: { tone: "neutral" }
})

export function Badge({
  children,
  className,
  tone,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  const resolvedTone = (tone ?? "neutral") as SemanticTone
  return (
    <span className={cn(badgeVariants({ tone: resolvedTone, className }))} data-tone={resolvedTone} {...props}>
      {children}
    </span>
  )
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
  defaultVariants: { tone: "neutral" }
})

export function Alert({
  className,
  role,
  tone,
  ...props
}: HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>) {
  const resolvedTone = (tone ?? "neutral") as SemanticTone
  const alertRole = role ?? (resolvedTone === "danger" ? "alert" : "status")
  return (
    <div
      aria-atomic={props["aria-atomic"] ?? "true"}
      aria-live={props["aria-live"] ?? (alertRole === "alert" ? "assertive" : "polite")}
      className={cn(alertVariants({ tone: resolvedTone, className }))}
      data-tone={resolvedTone}
      role={alertRole}
      {...props}
    />
  )
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const normalizedValue = Math.max(0, Math.min(100, value))
  const state = normalizedValue === 0 ? "Not started" : normalizedValue === 100 ? "Complete" : "In progress"
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="flex items-center gap-2 font-semibold">
          <span>{normalizedValue}%</span>
          <span className="rounded-full border border-border px-2 py-0.5 text-xs font-semibold text-muted-foreground">
            {state}
          </span>
        </span>
      </div>
      <ProgressPrimitive.Root
        aria-label={label}
        aria-valuetext={`${normalizedValue}% ${state.toLowerCase()}`}
        className="relative h-2 overflow-hidden rounded-full bg-muted"
        value={normalizedValue}
      >
        <ProgressPrimitive.Indicator
          className="h-full rounded-full bg-primary transition-transform"
          style={{ transform: `translateX(-${100 - normalizedValue}%)` }}
        />
      </ProgressPrimitive.Root>
    </div>
  )
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-muted", className)} {...props} />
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
  defaultVariants: { state: "empty" }
})

export const statusStateKinds = ["loading", "empty", "error", "success"] as const
export type StatusStateKind = (typeof statusStateKinds)[number]

const statusStateCueLabels: Record<StatusStateKind, string> = {
  loading: "Loading state",
  empty: "Empty state",
  error: "Error state",
  success: "Success state"
}

export function StatusState({
  action,
  children,
  className,
  state = "empty",
  title,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  action?: ReactNode
  state?: StatusStateKind
  title: string
}) {
  const statusRole = props.role ?? (state === "error" ? "alert" : "status")
  return (
    <div
      aria-atomic={props["aria-atomic"] ?? "true"}
      aria-busy={props["aria-busy"] ?? (state === "loading" ? "true" : undefined)}
      aria-label={props["aria-label"] ?? title}
      aria-live={props["aria-live"] ?? (statusRole === "alert" ? "assertive" : "polite")}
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
  )
}
