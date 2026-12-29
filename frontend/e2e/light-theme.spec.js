import { test, expect } from '@playwright/test'
import { seed, stateFixture } from './fixtures.test.js'

const lum = rgb => {
  const [r, g, b] = rgb.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 })
  return .2126 * r + .7152 * g + .0722 * b
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05) }
const rgb = value => value.match(/[\d.]+/g).slice(0, 3).map(Number)

test('light execution: black 3D card keeps light overlays, steppers and CTA legible', async ({ page }, testInfo) => {
  test.setTimeout(120000)
  const state = stateFixture(); state.theme = 'light'
  state.active = { id: 'light-session', d: '2026-10-21', name: 'Treino', routineId: 'e2e-routine', start: Date.now(), durationMs: 0, cur: 0,
    entries: [{ id: '0025', target: { mode: 'reps', bodyweight: false, weight: 87.5, reps: 6, rest: 90 }, sets: [{ w: 87.5, r: 6, done: false }] },
              { id: '0043', target: { mode: 'reps', bodyweight: false, weight: 60, reps: 8, rest: 90 }, sets: [{ w: 60, r: 8, done: false }] }] }
  await seed(page, { authenticated: true, state })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/workout')
  await expect(page.locator('.wp-media-card')).toBeVisible()
  await expect.poll(() => page.locator('[data-exercise-3d="0025"]').getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toMatch(/ready|error/)
  const colors = await page.evaluate(() => {
    const get = sel => { const el = document.querySelector(sel); const cs = getComputedStyle(el); return { color: cs.color, bg: cs.backgroundColor, opacity: cs.opacity } }
    return { card: get('.wp-media-card'), title: get('.wp-exercise-title'), target: get('.wp-exercise-target'),
      clock: get('.wp-card-clock'), next: get('.wp-exercise-nav--next'), expand: get('.wp-expand'),
      muscles: get('.media-muscles'), num: get('.wp-metric .num'), label: get('.wp-metric-label'), cta: get('.wp-main-action') }
  })
  expect(colors.card.bg).toBe('rgb(0, 0, 0)')
  for (const key of ['title', 'target', 'clock', 'next', 'expand', 'muscles']) {
    expect(ratio(rgb(colors[key].color), [0, 0, 0]), key).toBeGreaterThan(4.5)
  }
  expect(ratio(rgb(colors.num.color), [255, 255, 255])).toBeGreaterThan(7)
  expect(ratio(rgb(colors.label.color), [255, 255, 255])).toBeGreaterThan(4.5)
  expect(ratio(rgb(colors.cta.color), rgb(colors.cta.bg))).toBeGreaterThan(4.5)
  const cta = await page.locator('.wp-main-action').boundingBox()
  const ctaText = await page.locator('.wp-main-action').evaluate(el => {
    const range = document.createRange(); range.selectNodeContents(el)
    const r = range.getBoundingClientRect(); return { x: r.x, width: r.width }
  })
  expect(Math.abs((ctaText.x + ctaText.width / 2) - (cta.x + cta.width / 2))).toBeLessThan(24)
  await page.screenshot({ path: testInfo.outputPath('execucao-claro-390.png') })
  await page.setViewportSize({ width: 320, height: 720 })
  await page.screenshot({ path: testInfo.outputPath('execucao-claro-320.png') })
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false)
})

test('arc menu reopens in the current area (Evolução → Peso) and Voltar returns', async ({ page }, testInfo) => {
  const state = stateFixture(); state.theme = 'light'
  await seed(page, { authenticated: true, state })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/progress/weight')
  const toggle = page.locator('.dial-toggle')
  await expect(toggle).toBeVisible()
  await toggle.click()
  await expect(page.locator('.dial-center--back')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Peso', exact: true })).toHaveAttribute('aria-current', 'page')
  await page.screenshot({ path: testInfo.outputPath('menu-contextual-evolucao.png') })
  await page.locator('.dial-center--back').click()
  await expect(page.getByRole('button', { name: 'Início', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await toggle.click()
  await expect(page.getByRole('button', { name: 'Peso', exact: true })).toBeVisible()
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape')
  await page.goto('/#/home')
  await toggle.click()
  await expect(page.getByRole('button', { name: 'Início', exact: true })).toBeVisible()
  await expect(page.locator('.dial-center--back')).toHaveCount(0)
})

for (const [name, route] of [['home', '/#/home'], ['plano', '/#/plan'], ['biblioteca', '/#/library'],
  ['evolucao', '/#/progress'], ['comunidade', '/#/community'], ['configuracoes', '/#/settings']]) {
  test(`light theme screenshot ${name}`, async ({ page }, testInfo) => {
    const state = stateFixture(); state.theme = 'light'
    await seed(page, { authenticated: true, state })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(route)
    await page.waitForTimeout(700)
    await page.screenshot({ path: testInfo.outputPath(`claro-${name}.png`) })
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light')
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false)
  })
}

test('light home top texts stay readable over the photo, dark unchanged', async ({ page }, testInfo) => {
  const state = stateFixture(); state.theme = 'light'
  state.targetW = 70
  state.profile.startWeight = 80
  state.bodyweight = [{ w: 68, d: '2026-12-29', t: 1 }]
  await seed(page, { authenticated: true, state })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/home')
  await expect(page.locator('.profile-hero-facts')).toBeVisible()
  await expect(page.locator('.profile-hero-goal-head')).toBeVisible()
  const read = () => page.evaluate(() => {
    const get = sel => {
      const el = document.querySelector(sel)
      if (!el) return null
      const cs = getComputedStyle(el)
      return { color: cs.color, bg: cs.backgroundColor, shadow: cs.textShadow }
    }
    return {
      facts: get('.profile-hero-facts'),
      badge: get('.profile-hero-bmi-badge'),
      goal: get('.profile-hero-goal-head'),
      percent: get('.profile-hero-goal-head strong'),
      message: get('.profile-hero-message'),
    }
  })
  const light = await read()
  for (const key of ['facts', 'badge', 'goal']) {
    expect(light[key].color, key).toBe('rgb(30, 41, 59)')
    expect(light[key].shadow, key).toContain('255, 255, 255')
  }
  expect(light.percent.color).toBe('rgb(15, 23, 42)')
  expect(light.percent.shadow).toContain('255, 255, 255')
  if (light.message) expect(light.message.color).toBe('rgb(51, 65, 85)')
  await page.screenshot({ path: testInfo.outputPath('home-topo-claro-390.png') })
  await page.setViewportSize({ width: 320, height: 720 })
  await page.screenshot({ path: testInfo.outputPath('home-topo-claro-320.png') })
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark' })
  const dark = await read()
  expect(dark.facts.color).toBe('rgb(184, 184, 194)')
  expect(dark.facts.shadow).toBe('none')
  await page.screenshot({ path: testInfo.outputPath('home-topo-escuro-390.png') })
})
