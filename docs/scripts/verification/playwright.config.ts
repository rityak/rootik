import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: "*.spec.ts",
  outputDir: "../../../test-results/browser-tests",
  fullyParallel: true,
  workers: 1,
  timeout: 30_000,
  use: { baseURL: "http://127.0.0.1:61001", browserName: "chromium", trace: "retain-on-failure" },
  webServer: {
    cwd: fileURLToPath(new URL("../../../", import.meta.url)),
    command: "bun docs/scripts/verification/server.ts",
    url: "http://127.0.0.1:61001",
    reuseExistingServer: false,
  },
});
