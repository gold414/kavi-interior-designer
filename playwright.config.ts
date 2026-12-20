import { defineConfig, devices } from "@playwright/test";

const PORT = 3005;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: "list",
  timeout: 45_000,
  use: {
    baseURL: BASE_URL,
    channel: process.env.CI ? undefined : "chrome",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "mobile-android",
      use: {
        ...devices["Pixel 7"],
        viewport: { width: 360, height: 780 },
      },
    },
  ],
  webServer: {
    command: `pnpm exec next start -p ${PORT}`,
    url: `${BASE_URL}/en`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      SKIP_ENV_VALIDATION: "true",
      NODE_ENV: "production",
    },
  },
});
