import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:3100', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-375', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true } },
  ],
  webServer: { command: 'npm run build && npm run start', env: { PITCHSIDE_FAKE_DATA: '1' }, url: 'http://localhost:3100', reuseExistingServer: !process.env.CI, timeout: 240_000 },
})
