import { defineConfig, devices } from '@playwright/test'
import path from 'path'

const TEST_DB = path.resolve(__dirname, '..', 'data', 'test.db')

export default defineConfig({
  testDir: '.',           // tests are in e2e/ itself
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: 'http://localhost:5173',
    channel: 'chrome',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],
  webServer: [
    {
      command: `cross-env DB_PATH=${TEST_DB} uv run uvicorn backend.app.main:app --port 8000`,
      url: 'http://localhost:8000/api/health',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: { DB_PATH: TEST_DB },
    },
    {
      command: 'npm run dev --workspace=frontend',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
})
