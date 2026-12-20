import { defineConfig } from "@playwright/test";
const target = process.env.TEST_ORIGIN;
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30000,
  workers: 1,
  use: {
    baseURL: target || "http://localhost:5173",
    ignoreHTTPSErrors: target === "https://127.0.0.1:4443",
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  },
  webServer: target
    ? undefined
    : {
        command: "npm run dev",
        url: "http://localhost:5173/api/health",
        reuseExistingServer: true,
      },
});
