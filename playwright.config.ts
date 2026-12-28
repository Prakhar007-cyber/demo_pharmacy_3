import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT ?? 3100);

/**
 * Two workers: each is a full Chrome, and more than that stalls an ordinary laptop.
 * Runs against the production build. Run `npm run build` first. Uses the Chrome already on this computer.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 2,
  reporter: "list",
  timeout: 30_000,
  use: { baseURL: `http://localhost:${port}`, channel: "chrome", trace: "retain-on-failure" },
  webServer: { command: `npm run start -- -p ${port}`, port, reuseExistingServer: true },
});
