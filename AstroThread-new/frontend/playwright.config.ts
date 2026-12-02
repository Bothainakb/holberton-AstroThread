import { defineConfig } from '@playwright/test'

const testDatabaseUrl = process.env.TEST_DATABASE_URL
if (!testDatabaseUrl) {
  throw new Error('Set TEST_DATABASE_URL before running the end-to-end tests.')
}

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  timeout: 90_000,
  workers: 1,
  use: {
    baseURL: 'http://localhost:5173',
    viewport: { width: 1440, height: 900 },
  },
  webServer: [
    {
      command: 'node e2e/start-backend.mjs',
      url: 'http://localhost:5000/api/health',
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        DATABASE_URL: testDatabaseUrl,
        EMAIL_MODE: 'console',
        PYTHONUNBUFFERED: '1',
      },
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: true,
    },
  ],
})