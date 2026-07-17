import { type ReactNode, useEffect, useRef } from "react";

export function PublicFrame({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,hsl(213_41%_20%),hsl(218_45%_10%)_48%,hsl(221_47%_7%))] px-5 py-12 text-white sm:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] w-full max-w-5xl items-center">
        {children}
      </div>
    </main>
  );
}

export function FoundationState({
  action,
  eyebrow = "Night Owl Learning",
  message,
  title
}: {
  action?: ReactNode;
  eyebrow?: string;
  message: string;
  title: string;
}) {
  return (
    <PublicFrame>
      <section className="max-w-xl" role="status">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-300">{eyebrow}</p>
        <RouteHeading className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</RouteHeading>
        <p className="mt-4 max-w-lg text-base leading-7 text-slate-300">{message}</p>
        {action ? <div className="mt-7 flex flex-wrap gap-3">{action}</div> : null}
      </section>
    </PublicFrame>
  );
}

export function RouteHeading({ children, className }: { children: ReactNode; className?: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  return <h1 className={className} ref={heading} tabIndex={-1}>{children}</h1>;
}

export const primaryLinkClasses =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 focus-visible:outline-none";

export const secondaryDarkLinkClasses =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none";
