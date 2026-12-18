import { defineConfig, devices } from "@playwright/test"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))

export const appdata = process.env.VERAUD_E2E_APPDATA ?? join(here, ".runtime", "appdata")
export const FRONTEND_PORT = 7600
export const BACKEND_PORT = 7601
export const AGENT_SERVER_PORT = 7602

export default defineConfig({
  testDir: "./tests",
  testIgnore: ["**/live/**"],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  expect: { timeout: 5_000 },
  globalSetup: "./runner/global-setup.ts",
  reporter: [
    ["list"],
    ["json", { outputFile: process.env.VERAUD_E2E_RESULTS_JSON ?? join(here, ".runtime", "playwright-results.json") }],
  ],
  outputDir: process.env.VERAUD_E2E_ARTIFACTS_DIR ?? join(here, ".runtime", "playwright-artifacts"),
  use: {
    baseURL: `http://127.0.0.1:${FRONTEND_PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
})
