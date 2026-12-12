import { test, expect } from '@playwright/test'
import { seed, stateFixture } from './fixtures.test.js'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

async function openShare(page) {
  const state = stateFixture()
  state.workouts = [{ id: 'completed-workout', name: 'Peito, ombros e tríceps', d: '2026-12-10', durationMs: 3120000,
    entries: ['0025', '0033', '0041', '0051', '0061'].map(id => ({ id, sets: [{ w: 42.5, r: 10, done: true }, { w: 42.5, r: 8, done: true }, { w: 60, r: 10, done: false }] })) }]
  await seed(page, { state })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/progress/history')
  await page.locator('.history-list .workout-row').click()
  await page.locator('.sheet').getByRole('button', { name: 'Compartilhar treino', exact: true }).click()
  await expect(page.locator('.share-highlight-sprite')).toBeVisible()
}

test('share picker offers readable, reachable choices on narrow and short phones', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await openShare(page)
  const sheet = page.locator('.share-sheet-modal')
  await page.screenshot({ path: info.outputPath('share-mobile.png') })
  await expect(sheet).toHaveAccessibleName('Compartilhar treino')
  await expect(sheet.getByRole('button', { name: 'Fechar', exact: true })).toBeVisible()
  const tabs = sheet.getByRole('tab')
  await expect(tabs).toHaveCount(11)
  for (const viewport of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 667, height: 375 }]) {
    await page.setViewportSize(viewport)
    await expect.poll(() => sheet.evaluate(el => {
      const bounds = el.getBoundingClientRect()
      return bounds.left >= -1 && bounds.right <= innerWidth + 1 && bounds.top >= -1 && bounds.bottom <= innerHeight + 1
    })).toBe(true)
    await expect.poll(() => tabs.evaluateAll(items => items.every(item => {
      const bounds = item.getBoundingClientRect()
      return bounds.width >= 44 && bounds.height >= 44
    }))).toBe(true)
    await expect(sheet.locator('.share-btn-action')).toBeInViewport()
  }
  await page.setViewportSize({ width: 320, height: 640 })
  const preview = sheet.locator('.workout-share-preview-area')
  for (let index = 1; index <= 5; index++) {
    await preview.dragTo(preview, { sourcePosition: { x: 270, y: 100 }, targetPosition: { x: 30, y: 100 } })
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true')
    expect(await tabs.nth(index).evaluate(el => {
      const bounds = el.getBoundingClientRect()
      const track = el.closest('.workout-share-layout-picker').getBoundingClientRect()
      return bounds.left >= track.left - 1 && bounds.right <= track.right + 1
    })).toBe(true)
  }
  await tabs.first().click()
  await tabs.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.nth(1)).toBeFocused()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await sheet.getByRole('button', { name: 'Fechar', exact: true }).click()
  await expect(sheet).toHaveCount(0)
  await expect(page.locator('.sheet')).toBeVisible()
})

test('first story uses the FPP black canvas and only completed exercise evidence', async ({ page }, info) => {
  await page.setViewportSize({ width: 430, height: 932 })
  await openShare(page)
  const card = page.locator('.workout-story-canvas')
  await card.screenshot({ path: info.outputPath('premium-story.png'), animations: 'disabled' })
  await expect(card).toHaveCSS('background-color', 'rgb(0, 0, 0)')
  await expect(card.locator('.share-card-stats')).toContainText('10')
  await expect(card.locator('.share-card-stats')).toContainText('42,5')
  await expect(card.locator('.share-card-stats')).not.toContainText('60')
  await expect(card.locator('.share-card-exercise')).toHaveCount(5)
  await expect.poll(() => card.evaluate(el => {
    const bounds = el.getBoundingClientRect()
    return [...el.querySelectorAll('.share-card-content > *, .share-card-exercise')].every(item => {
      const rect = item.getBoundingClientRect()
      return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1 && rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1
    })
  })).toBe(true)
})

test('plan days remain readable and progress metrics use two mobile columns', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await seed(page)
  await page.goto('/#/plan')
  const days = page.locator('.plan-day')
  await expect(days).toHaveCount(7)
  expect(await days.evaluateAll(items => items.every(item => item.getBoundingClientRect().width >= 44))).toBe(true)
  await expect(days.first().locator('.plan-day-name')).toBeVisible()
  await page.goto('/#/progress')
  const metrics = page.locator('.stats-overview')
  await expect(metrics).toBeVisible()
  const layout = await metrics.evaluate(el => ({
    columns: getComputedStyle(el).gridTemplateColumns.split(' ').length,
    labelSize: parseFloat(getComputedStyle(el.querySelector('span')).fontSize),
    valueSize: parseFloat(getComputedStyle(el.querySelector('b')).fontSize),
  }))
  expect(layout.columns).toBe(2)
  expect(layout.labelSize).toBeGreaterThanOrEqual(12)
  expect(layout.valueSize).toBeGreaterThanOrEqual(26)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
})

test('privacy customization scrolls within a small viewport and keeps keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await seed(page)
  await page.goto('/#/home')
  await expect(page.locator('.home-view')).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('fitproplayer:privacy-settings')))
  const dialog = page.getByRole('dialog', { name: 'Privacidade e cookies' })
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate(el => {
    const rect = el.getBoundingClientRect()
    return rect.top >= 0 && rect.bottom <= innerHeight && el.scrollHeight > el.clientHeight
  })).toBe(true)
  await dialog.getByRole('button', { name: 'Salvar escolhas' }).scrollIntoViewIfNeeded()
  await expect(dialog.getByRole('button', { name: 'Salvar escolhas' })).toBeInViewport()
  await page.keyboard.press('Tab')
  expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('home reads the stored active workout duration without invalid time text', async ({ page }) => {
  const state = stateFixture()
  state.workouts = [{ id: 'duration-only', name: 'Treino concluído', d: '2026-11-18', durationMs: 300000, entries: [] }]
  await page.clock.setFixedTime(new Date('2026-11-18T15:00:00Z'))
  await seed(page, { state })
  await page.goto('/#/home')
  await expect(page.locator('.home-now-metrics')).toContainText('5 min')
  await expect(page.locator('.home-now-metrics')).not.toContainText('NaN')
})

test('standalone experiment routes and their panels fit mobile', async ({ page }) => {
  const output = resolve('../output/mobile-review/experiments')
  mkdirSync(output, { recursive: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seed(page)
  await page.goto('/#/tests/home-glass')
  await expect(page).toHaveURL(/#\/tests\/home-glass$/)
  await expect(page.locator('.home-glass-experiment')).toBeVisible()
  await page.screenshot({ path: resolve(output, 'home-glass.png'), fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  await page.goto('/#/motion-feedback')
  await expect(page.locator('[data-motion-showcase]')).toBeVisible()
  for (const name of ['Botões', 'Fluxos', 'Estados', 'Estruturas', 'Recuperação']) {
    await page.getByRole('tab', { name: new RegExp('^' + name + ' ') }).click()
    await expect(page.getByRole('tabpanel', { name: new RegExp('^' + name + ' ') })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
    await page.screenshot({ path: resolve(output, `feedback-${name}.png`), fullPage: true })
  }
})

test('light theme keeps personal screens readable and unknown routes return home', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = stateFixture()
  state.theme = 'light'
  state.accent = 'teal'
  await seed(page, { state })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (const path of ['/plan', '/progress', '/library', '/account']) {
    await page.goto('/#' + path)
    await expect(page).toHaveURL(new RegExp('#' + path + '$'))
    await expect(page.locator('h1,h2,h3').first()).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
    await page.screenshot({ path: info.outputPath(`light-${path.slice(1)}.png`), fullPage: true })
  }
  await page.goto('/#/not-an-fpp-route')
  await expect(page).toHaveURL(/#\/home$/)
  await expect(page.locator('.home-view')).toBeVisible()
  expect(errors).toEqual([])
})
