import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: './e2e', testMatch: ['**/live-timer.pwa.spec.js', '**/live-timer-audit.pwa.spec.js'], workers: 1, timeout: 60000,
  use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium', baseURL: 'http://127.0.0.1:8081', serviceWorkers: 'allow', trace: 'off', video: 'off', screenshot: 'off' },
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 8081 --strictPort', url: 'http://127.0.0.1:8081', reuseExistingServer: false },
})
