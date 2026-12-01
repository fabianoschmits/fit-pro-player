import { defineConfig } from '@playwright/test'
import pwa from './playwright.pwa.config.js'
export default defineConfig({ ...pwa, testMatch: '**/training-periodization.pwa.spec.js', outputDir: './test-results-periodization' })
