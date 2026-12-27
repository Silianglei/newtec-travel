import { defineConfig, devices } from "@playwright/test";
import baseConfig from "./playwright.config";

// Keep the credential-free PR suite on Chromium while exercising the same
// scenarios against the other browser engines in the scheduled workflow.
export default defineConfig({
  ...baseConfig,
  projects: [
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } }
  ],
  /*
   * The built site, not `pnpm dev`. Next's dev client reloads any page whose
   * transferSize is 0, taking it for a cached copy, and WebKit reports 0 for
   * every page that is still arriving. Pages then reload themselves mid-test.
   * It is also what customers get, and nothing compiles while a test waits.
   */
  webServer: {
    command: "pnpm build && pnpm start",
    url: "http://127.0.0.1:3000/en",
    // A dev server already on this port would bring the reloads straight back.
    reuseExistingServer: false,
    timeout: 300000
  }
});
