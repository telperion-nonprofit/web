import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4322";
const desktop = { viewport: { width: 1440, height: 900 } };

export default defineConfig({
  testDir: "./tests",
  // tests/unit/*.test.ts belong to node:test (`npm run test:unit`).
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // The job log needs the failures in text, CI also uploads the HTML report.
  reporter: process.env.CI
    ? [["list"], ["html", { open: "never" }]]
    : [["html"]],
  timeout: 60_000,
  use: { baseURL, locale: "cs-CZ", trace: "on-first-retry" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], ...desktop } },
    { name: "firefox", use: { ...devices["Desktop Firefox"], ...desktop } },
    { name: "webkit", use: { ...devices["Desktop Safari"], ...desktop } },
    { name: "Mobile Chrome", use: devices["Pixel 5"] },
    { name: "Mobile Safari", use: devices["iPhone 13"] },
  ],
  webServer: {
    // The tests run against the production build with the headers from
    // vercel.json. `astro dev` has other styles, no sitemap and no headers.
    // --host: without it the server takes "localhost", which can mean IPv6 only.
    // --ignore-lock keeps the server in the foreground, also for an AI agent.
    command:
      "npm run build && npm run preview -- --host 127.0.0.1 --port 4322 --ignore-lock",
    url: baseURL,
    timeout: 120_000,
    // Without this, the log does not say why a server did not start.
    stdout: process.env.CI ? "pipe" : "ignore",
    reuseExistingServer: !process.env.CI,
  },
});
