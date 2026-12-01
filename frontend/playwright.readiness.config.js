import {defineConfig,devices} from '@playwright/test'
export default defineConfig({
 testDir:'./e2e',testMatch:'**/final-readiness.spec.js',workers:1,timeout:60000,
 expect:{timeout:10000},use:{...devices['Pixel 7'],baseURL:'http://127.0.0.1:8082',serviceWorkers:'block',reducedMotion:'reduce',trace:'off',video:'off',screenshot:'off'},
 webServer:{command:'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 8082 --strictPort',url:'http://127.0.0.1:8082',reuseExistingServer:false,env:{VITE_STANDALONE:'0',VITE_SUPABASE_URL:'https://fitpp-test.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_browser_test_fixture'}}
})
