import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 180000,
  use: {
    actionTimeout: 12000,
    baseURL: process.env.TEST_URL || "http://127.0.0.1:3000",
    channel: process.env.BROWSER_CHANNEL || "chrome",
    reducedMotion: "reduce",
  },
});
