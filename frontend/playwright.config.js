import { defineConfig, devices } from '@playwright/test'
const port = Number(process.env.FPP_E2E_PORT || 8080)
const baseURL = `http://127.0.0.1:${port}`
export default defineConfig({
  testDir: './e2e', fullyParallel: false, workers: 1, timeout: 60000,
  testIgnore: ['**/pwa.spec.js','**/live-timer.pwa.spec.js','**/live-timer-audit.pwa.spec.js','**/training-periodization.pwa.spec.js','**/fixtures.test.js'],
  expect: { timeout: 10000 }, reporter: [['list']],
  use: { baseURL, trace:'retain-on-failure', screenshot:'only-on-failure', serviceWorkers:'block' },
  projects:[{name:'desktop-chromium',use:{...devices['Desktop Chrome']}},{name:'mobile-chromium',use:{...devices['Pixel 7'],defaultBrowserType:'chromium'}},{name:'mobile-webkit',testMatch:['**/app-launch.spec.js','**/insights.spec.js','**/corner-navigation.spec.js','**/pwa-viewport.spec.js','**/pwa-install.spec.js','**/plan-switching.spec.js','**/relationship-lifecycle.spec.js','**/fpp-flex.spec.js','**/training-comparison.spec.js','**/weekly-progress.spec.js'],use:{...devices['iPhone 13'],defaultBrowserType:'webkit'}}],
  webServer:{command:`node node_modules/vite/bin/vite.js --host 127.0.0.1 --port ${port} --strictPort`,url:baseURL,reuseExistingServer:false,env:{VITE_STANDALONE:'0',VITE_SUPABASE_URL:'https://fitpp-test.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_browser_test_fixture'}},
})
