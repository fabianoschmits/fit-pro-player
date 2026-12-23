import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { configDefaults } from 'vitest/config'
import { inlineAppleTouchIcon } from './build/inline-apple-touch-icon.js'

const media = process.env.MEDIA_TARGET || 'http://127.0.0.1:8888'

export default defineConfig({
  define: { 'import.meta.env.VITE_APP_VERSION': JSON.stringify(JSON.parse(readFileSync(new URL('./package.json',import.meta.url),'utf8')).version) },
  plugins: [inlineAppleTouchIcon(), react()],
  // Browser and unit-test optimizers must not invalidate each other's dependency URLs.
  cacheDir: process.env.VITEST ? 'node_modules/.vite-unit' : `node_modules/.vite-browser-${process.env.FPP_E2E_PORT || 'app'}`,
  optimizeDeps: { include: ['qrcode'], holdUntilCrawlEnd: false },
  test: { exclude: [...configDefaults.exclude, 'e2e/**'] },
  base: './',
  server: {
    proxy: {
      '/img': { target: media, changeOrigin: true },
      '/gif': { target: media, changeOrigin: true }
    }
  },
  // The only chunk above Vite's default is the optional Hindi instruction catalogue
  // (1.58 MB raw / ~122 kB gzip), fetched only after that language is selected.
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        // Give the lazy three.js/player chunk a stable recognisable name so
        // the PWA precache can exclude it; it loads only in execution.
        chunkFileNames: chunk => chunk.facadeModuleId?.includes('/features/exercise-3d/player/')
          ? 'assets/exercise-3d-player-[hash].js'
          : 'assets/[name]-[hash].js',
      },
    },
  }
})
