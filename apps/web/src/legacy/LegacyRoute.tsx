import { lazy, Suspense } from "react";
import { RouteHeading } from "@/app/FoundationState";
import { Link } from "@/app/navigation";

const GeneratedApp = lazy(async () => {
  const appModule = await import("../App");
  return { default: appModule.App };
});

export default function LegacyRoute() {
  return (
    <div className="min-h-screen bg-background">
      <RouteHeading className="sr-only">Legacy preview</RouteHeading>
      <aside className="flex flex-col gap-2 border-b border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between" role="note">
        <p><strong>Legacy preview:</strong> this generated workflow is retained for reference while its route is rescued.</p>
        <Link className="shrink-0 font-semibold underline underline-offset-4" href="/student">Return to the rescued workspace</Link>
      </aside>
      <Suspense fallback={<main aria-busy="true" className="flex min-h-[70vh] items-center justify-center p-6"><p className="text-sm text-muted-foreground">Loading legacy preview…</p></main>}>
        <GeneratedApp />
      </Suspense>
    </div>
  );
}
