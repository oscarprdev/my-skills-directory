import { defineConfig, devices } from "@playwright/test";

import { E2E_API_PORT, E2E_API_URL, E2E_AUTH_PORT, E2E_AUTH_URL, E2E_USER } from "./e2e/env";

/*
 * End-to-end tests run the production build against in-memory fakes of
 * Auth Manager (e2e/fake-auth.ts) and the skills API (e2e/fake-api.ts). The
 * tests share the fake API's state, so they run one at a time and reset it.
 */

const isCI = Boolean(process.env.CI);
const APP_PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "node e2e/fake-auth.ts",
      url: `${E2E_AUTH_URL}/healthz`,
      env: { PORT: String(E2E_AUTH_PORT), FAKE_AUTH_EMAIL: E2E_USER.email, FAKE_AUTH_PASSWORD: E2E_USER.password },
      reuseExistingServer: !isCI,
    },
    {
      command: "node e2e/fake-api.ts",
      url: `${E2E_API_URL}/healthz`,
      env: { PORT: String(E2E_API_PORT) },
      reuseExistingServer: !isCI,
    },
    {
      command: `pnpm build && pnpm start --port ${APP_PORT}`,
      url: `http://localhost:${APP_PORT}/login`,
      env: {
        AUTH_URL: E2E_AUTH_URL,
        AUTH_APP_ID: "my-skills-directory",
        APP_URL: `http://localhost:${APP_PORT}`,
        API_URL: E2E_API_URL,
        NEXT_TELEMETRY_DISABLED: "1",
      },
      timeout: 300_000,
      reuseExistingServer: !isCI,
    },
  ],
});
