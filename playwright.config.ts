import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  use: {
    baseURL: 'http://127.0.0.1:3100',
    locale: 'ko-KR',
    colorScheme: 'light',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: [
    {
      command: 'node tests/integration/mock-openai-server.mjs',
      url: 'http://127.0.0.1:4010/ok',
      reuseExistingServer: false,
      timeout: 30_000
    },
    {
      command: 'pnpm dev --port 3100',
      url: 'http://127.0.0.1:3100/api/health',
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        ...process.env,
        DATABASE_PATH: '.data/e2e.db',
        AUTH_TEST_MODE: '1',
        NUXT_APP_SECRET: 'e2e-secret-0123456789abcdef0123456789abcdef',
        NUXT_OPENAI_API_KEY: 'mock',
        NUXT_OPENAI_BASE_URL: 'http://127.0.0.1:4010/v1',
        NUXT_OCR_MODEL: 'mock-vision',
        NUXT_YOUTUBE_OEMBED_URL: 'http://127.0.0.1:4010/oembed'
      }
    }
  ],
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
})
