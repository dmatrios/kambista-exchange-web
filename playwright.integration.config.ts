import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

export default defineConfig({
  testDir: './test/integration',
  workers: 1,
  timeout: 90000,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3189',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer: [
    {
      command: 'pnpm run start:test',
      cwd: resolve(process.env.KAMBISTA_API_DIR ?? '../kambista-exchange-api'),
      url: 'http://127.0.0.1:3188/v1/health',
      timeout: 120000,
      reuseExistingServer: false,
    },
    {
      command: 'pnpm dev --host localhost --port 3189',
      env: {
        NUXT_BACKEND_API_BASE: 'http://127.0.0.1:3188/v1',
        KAMBISTA_TEST_BUILD_DIR: '.nuxt-integration',
      },
      url: 'http://localhost:3189/login',
      timeout: 120000,
      reuseExistingServer: false,
    },
  ],
});
