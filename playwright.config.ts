import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './test/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3190',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm dev --host localhost --port 3190',
    env: { KAMBISTA_TEST_BUILD_DIR: '.nuxt-e2e' },
    url: 'http://localhost:3190/login',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
