import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "foundation.spec.ts",
  use: {
    baseURL: "http://127.0.0.1:53174",
    trace: "on-first-retry"
  },
  webServer: {
    command: "pnpm dev:foundation:test",
    url: "http://127.0.0.1:53174",
    reuseExistingServer: false
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
