import { defineConfig } from "@playwright/test";
const origin = "http://127.0.0.1:3100";
export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  reporter: "list",
  use: { baseURL: origin, browserName: "chromium", trace: "retain-on-failure" },
  webServer: {
    command: "npm run start -- --port 3100",
    url: origin,
    timeout: 90000,
    reuseExistingServer: false,
    env: {
      CONTENT_MODE: "fixtures",
      ALLOW_FIXTURE_BUILD: "1",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      SANITY_REVALIDATE_SECRET: "test-server-only-webhook",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
