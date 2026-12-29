import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

/**
 * Load local environment variables from `.env` (see `.env.example`).
 * In CI the same variables come from GitHub Actions secrets.
 */
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

/** Toolshop UI. Override with BASE_URL to target another build (e.g. with-bugs or local Docker). */
const baseURL = process.env.BASE_URL || 'https://practicesoftwaretesting.com';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI: the hosted app is shared and rate limited. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL,

    /* The Toolshop UI marks elements with `data-test`, so `getByTestId` uses that attribute. */
    testIdAttribute: 'data-test',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',

    /* Capture a screenshot and video only when a test fails, for CI debugging. */
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    /* Logs in once per role and saves the session to `.auth/` (gitignored). */
    { name: 'auth-setup', testMatch: 'setup/auth.setup.ts' },
    /* Unauthenticated specs on every browser. */
    {
      name: 'chromium',
      testIgnore: ['setup/**', 'ui/customer/**'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: ['setup/**', 'ui/customer/**'],
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: ['setup/**', 'ui/customer/**'],
      use: { ...devices['Desktop Safari'] },
    },
    /* Signed-in customer specs reuse the saved session (Chromium only). */
    {
      name: 'customer',
      testMatch: 'ui/customer/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/customer.json' },
      dependencies: ['auth-setup'],
    },
  ],
});
