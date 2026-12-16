import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';
const jsonOutputFile = process.env.PLAYWRIGHT_JSON_OUTPUT;
const desktopViewport = { width: 1440, height: 900 };

export default defineConfig({
  testDir: './e2e',
  testMatch: /.*\.spec\.ts/,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  outputDir: 'test-results/playwright-artifacts',
  reporter: jsonOutputFile ? [['list'], ['json', { outputFile: jsonOutputFile }]] : [['list']],
  use: {
    baseURL,
    viewport: desktopViewport,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: desktopViewport },
    },
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: desktopViewport },
    },
    {
      name: 'msedge',
      use: { ...devices['Desktop Chrome'], channel: 'msedge', viewport: desktopViewport },
    },
  ],
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
