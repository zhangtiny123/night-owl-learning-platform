import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { isApiError } from "@/api/errors";
import { RouteHeading } from "@/app/FoundationState";
import { Button, Skeleton, StatusState } from "@/components/ui";

export function StudentRouteLoading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <section aria-busy="true" aria-label={`Loading ${title.toLowerCase()}`}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</RouteHeading>
      <Skeleton className="mt-3 h-5 max-w-xl" />
      <div className="mt-10 space-y-4 border-y border-slate-200 py-7">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    </section>
  );
}

export function StudentRouteError({
  error,
  eyebrow,
  notFoundMessage,
  notFoundTitle,
  retry
}: {
  error: unknown;
  eyebrow: string;
  notFoundMessage: string;
  notFoundTitle: string;
  retry: () => void;
}) {
  const kind = isApiError(error) ? error.kind : "server";
  const [title, message] = kind === "not-found"
    ? [notFoundTitle, notFoundMessage]
    : kind === "offline"
      ? ["You appear to be offline", "Reconnect to load this persisted learning context."]
      : kind === "contract"
        ? ["The learning response changed", "Night Owl stopped before showing data that did not match the v1 contract."]
        : ["The learning service is unavailable", "Your persisted data remains stored. Try again in a moment."];
  return (
    <div>
      <Eyebrow>{eyebrow}</Eyebrow>
      <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</RouteHeading>
      <StatusState
        action={kind === "not-found" ? undefined : (
          <Button onClick={retry} variant="secondary"><RefreshCw aria-hidden="true" size={16} /> Try again</Button>
        )}
        className="mt-8 max-w-2xl"
        state={kind === "not-found" ? "empty" : "error"}
        title={title}
      >
        {message}
      </StatusState>
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">{children}</p>;
}
