import {defineConfig} from "@playwright/test";
import {existsSync} from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const baseURL = "http://127.0.0.1:3210";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  timeout: 480_000,
  expect: {timeout: 90_000},
  use: {baseURL},
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3210",
    url: baseURL,
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
