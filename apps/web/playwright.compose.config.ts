import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "compose.spec.ts",
  timeout: 30_000,
  use: {
    baseURL: process.env.NIGHT_OWL_WEB_URL ?? "http://localhost:8080",
    trace: "on-first-retry"
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
