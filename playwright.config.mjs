import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.pw.mjs",
  timeout: 60000,
  use: {
    actionTimeout: 5500,
    baseURL: "http://127.0.0.1:4193/",
    viewport: { width: 1180, height: 690 },
    hasTouch: true,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    screenshot: "only-on-failure",
  },
  webServer: {
    reuseExistingServer: true,
    command: "npm run preview",
    url: "http://127.0.0.1:4193/",
    timeout: 15000,
  },
});
