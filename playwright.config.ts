import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 10_000 },

  reporter: isCI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://justbookit.pl',
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',

    // Evidence for failing tests – attached to the HTML report and saved in test-results/
    screenshot: { mode: 'only-on-failure', fullPage: true },
    trace: 'retain-on-failure',
    video: 'retain-on-failure',

    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Locally, use the Google Chrome installed on the machine (no browser download,
        // works on older macOS versions where Playwright's bundled Chromium is unsupported).
        // In CI, use Playwright's bundled Chromium. Override with PW_CHANNEL=chromium|chrome|msedge.
        channel: process.env.PW_CHANNEL ?? (isCI ? undefined : 'chrome'),
      },
    },
  ],
});
