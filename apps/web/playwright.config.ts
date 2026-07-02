import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:53173",
    trace: "on-first-retry"
  },
  webServer: {
    command: "pnpm dev:test",
    url: "http://127.0.0.1:53173",
    reuseExistingServer: false
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
