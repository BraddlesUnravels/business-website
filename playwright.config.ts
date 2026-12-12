import { defineConfig, devices } from "@playwright/test";

const port = 4177;

export default defineConfig({
  testDir: "playwright",
  testMatch: "**/*.pw.ts",
  // Playwright clears its output dir, and test-results/ also holds media-mutations.json.
  outputDir: "playwright-results",
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
  },
  projects: [
    {
      name: "chromium",
      testIgnore: "**/*.fixtures.pw.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "gallery-fixtures",
      testMatch: "**/stacked-media-gallery.fixtures.pw.ts",
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:4179" },
    },
    ...(process.env.PLAYWRIGHT_WEBKIT === "1"
      ? [
          {
            name: "webkit",
            testMatch: "**/stacked-media-gallery*.pw.ts",
            use: { ...devices["Desktop Safari"] },
          },
        ]
      : []),
  ],
  // Analytics settings are inlined at build time, so the server is built here.
  webServer: [
    {
      command: `PUBLIC_GA_MEASUREMENT_ID=G-TEST123456 bun run build.docker && PORT=${port} bun server/entry.bun.js`,
      env: {
        ACA_DEMO_ACCESS_LINK:
          "{{ACA_DEMO_DOMAIN}}/?code={{ACA_GENERAL_ACCESS_CODE}}",
        ACA_DEMO_DOMAIN: "https://demo.example.test",
        ACA_GENERAL_ACCESS_CODE: "test-code",
      },
      url: `http://127.0.0.1:${port}/health`,
      reuseExistingServer: false,
      timeout: 300_000,
    },
    {
      command:
        "bunx vite --config test/fixtures/gallery-fixtures.vite.config.ts --mode ssr",
      url: "http://127.0.0.1:4179/gallery-fixtures/images",
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
