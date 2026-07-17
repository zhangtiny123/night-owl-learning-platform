import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import { NightOwlApp } from "./app/NightOwlApp";
import "./styles.css";

const LegacyApp = lazy(async () => {
  const appModule = await import("./App");
  return { default: appModule.App };
});

const Runtime = import.meta.env.MODE === "legacy-test" ? LegacyApp : NightOwlApp;

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Suspense
      fallback={
        <main aria-busy="true" className="flex min-h-screen items-center justify-center p-6">
          <p className="text-sm text-muted-foreground">Loading Night Owl…</p>
        </main>
      }
    >
      <Runtime />
    </Suspense>
  </React.StrictMode>
);
