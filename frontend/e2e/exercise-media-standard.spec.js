import { test, expect } from '@playwright/test'
import { seed, stateFixture } from './fixtures.test.js'

test('library thumbnails are all BodyMap muscle silhouettes, never sprites', async ({ page }, testInfo) => {
  const state = stateFixture(); state.theme = 'light'
  await seed(page, { authenticated: true, state })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/library')
  const thumbs = page.locator('.library-list .thumb')
  await expect(thumbs.first()).toBeVisible()
  const audit = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('.library-list .picker-item')]
    return {
      rows: rows.length,
      muscle: rows.filter(r => r.querySelector('.exercise-muscle-thumb svg')).length,
      spriteImg: rows.filter(r => r.querySelector('.exercise-sprite-thumb, img')).length,
    }
  })
  expect(audit.rows).toBeGreaterThan(10)
  expect(audit.muscle).toBe(audit.rows)
  expect(audit.spriteImg).toBe(0)
  await page.screenshot({ path: testInfo.outputPath('biblioteca-bodymap-claro.png') })
})

test('weight/reps cards are equal, aligned, lower and more rounded', async ({ page }, testInfo) => {
  test.setTimeout(120000)
  for (const theme of ['light', 'dark']) {
    const state = stateFixture(); state.theme = theme
    state.active = { id: 'cards-session', d: '2026-10-21', name: 'Treino', routineId: 'e2e-routine', start: Date.now(), durationMs: 0, cur: 0,
      entries: [{ id: '0025', target: { mode: 'reps', bodyweight: false, weight: 87.5, reps: 6, rest: 90 }, sets: [{ w: 87.5, r: 6, done: false }] },
                { id: '0043', target: { mode: 'reps', bodyweight: false, weight: 60, reps: 8, rest: 90 }, sets: [{ w: 60, r: 8, done: false }] }] }
    await seed(page, { authenticated: true, state })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/#/workout')
    await expect(page.locator('.wp-metric')).toHaveCount(2)
    const geo = await page.evaluate(() => [...document.querySelectorAll('.wp-metric')].map(card => {
      const r = card.getBoundingClientRect()
      const label = card.querySelector('.wp-metric-label').getBoundingClientRect()
      const num = card.querySelector('.stp .num').getBoundingClientRect()
      const btn = card.querySelector('.stp button').getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height, radius: getComputedStyle(card).borderTopLeftRadius,
        labelY: label.y, labelH: label.height, labelText: card.querySelector('.wp-metric-label').textContent,
        underline: getComputedStyle(card.querySelector('.metric-info-trigger') || card.querySelector('.wp-metric-label')).textDecorationLine,
        numY: num.y, btnY: btn.y, btnH: btn.height }
    }))
    expect(geo[0].labelText).toContain('Peso')
    expect(geo[1].labelText).toContain('Repetições')
    expect(Math.abs(geo[0].y - geo[1].y)).toBeLessThan(1)
    expect(Math.abs(geo[0].w - geo[1].w)).toBeLessThan(1)
    expect(Math.abs(geo[0].h - geo[1].h)).toBeLessThan(1)
    expect(geo[0].h).toBeLessThanOrEqual(96)
    expect(parseFloat(geo[0].radius)).toBeGreaterThanOrEqual(24)
    expect(Math.abs(geo[0].labelY - geo[1].labelY)).toBeLessThan(1)
    expect(Math.abs(geo[0].labelH - geo[1].labelH)).toBeLessThan(1)
    expect(geo[1].underline).toBe('none')
    expect(Math.abs(geo[0].numY - geo[1].numY)).toBeLessThan(2)
    expect(Math.abs(geo[0].btnY - geo[1].btnY)).toBeLessThan(1)
    expect(geo[0].btnH).toBeGreaterThanOrEqual(44)
    // Footer controls form a row below name + load, near the card bottom.
    const footer = await page.evaluate(() => {
      const rect = sel => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cy: r.y + r.height / 2, bottom: r.bottom } }
      return { card: rect('.wp-media-card'), target: rect('.wp-exercise-target'),
        muscles: rect('.media-muscles'), playback: rect('.media-playback'), rotation: rect('.exercise-media-3d-rotation') }
    })
    for (const key of ['muscles', 'playback']) {
      expect(footer[key].y, key).toBeGreaterThanOrEqual(footer.target.bottom)
      expect(Math.abs(footer[key].cy - footer.muscles.cy), key).toBeLessThan(2)
      expect(footer[key].h).toBeGreaterThanOrEqual(44)
      expect(footer.card.bottom - footer[key].bottom, key).toBeGreaterThanOrEqual(6)
      expect(footer.card.bottom - footer[key].bottom, key).toBeLessThanOrEqual(16)
    }
    if (footer.rotation) expect(Math.abs(footer.rotation.cy - footer.muscles.cy)).toBeLessThan(2)
    // Queue thumbnails are BodyMap too, with no animated sprite preview.
    await page.locator('.wp-queue-details summary').click()
    await expect(page.locator('.workout-exercise-tab .exercise-muscle-thumb').first()).toBeVisible()
    await expect(page.locator('.workout-exercise-rail .exercise-guide-motion')).toHaveCount(0)
    await page.screenshot({ path: testInfo.outputPath(`execucao-cards-${theme}.png`) })
    await page.setViewportSize({ width: 320, height: 720 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false)
  }
})

test('very long exercise name shrinks to fit and footer buttons stay inside the card', async ({ page }, testInfo) => {
  test.setTimeout(120000)
  for (const theme of ['light', 'dark']) {
    const state = stateFixture(); state.theme = theme
    const longName = 'Supino inclinado com halteres e rotação externa simultânea em banco ajustável'
    state.customEx = [{ id: 'custom-long', name: longName, n: longName, bp: 'chest', tg: 'pectorals', eq: 'dumbbell', sm: [], custom: true }]
    state.active = { id: 'long-session', d: '2026-10-21', name: 'Treino', routineId: 'e2e-routine', start: Date.now(), durationMs: 0, cur: 0,
      entries: [{ id: 'custom-long', target: { mode: 'reps', bodyweight: false, weight: 37.5, reps: 10, rest: 90 }, sets: [{ w: 37.5, r: 10, done: false }] }] }
    await seed(page, { authenticated: true, state })
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/#/workout')
      await expect(page.locator('.wp-exercise-title')).toContainText('Supino inclinado')
      await page.waitForTimeout(400)
      const geo = await page.evaluate(() => {
        const rect = sel => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom } }
        const title = document.querySelector('.wp-exercise-title')
        return { card: rect('.wp-media-card'), title: rect('.wp-exercise-title'), target: rect('.wp-exercise-target'),
          muscles: rect('.media-muscles'), playback: rect('.media-playback'), rotation: rect('.exercise-media-3d-rotation'),
          fontSize: parseFloat(getComputedStyle(title).fontSize),
          titleScrollW: title.scrollWidth, titleClientW: title.clientWidth,
          innerScrollH: title.firstElementChild.getBoundingClientRect().height, titleClientH: title.clientHeight }
      })
      expect(geo.titleScrollW).toBeLessThanOrEqual(geo.titleClientW + 1)
      expect(geo.innerScrollH).toBeLessThanOrEqual(geo.titleClientH + 1)
      expect(geo.title.x).toBeGreaterThanOrEqual(geo.card.x)
      expect(geo.title.right).toBeLessThanOrEqual(geo.card.right)
      for (const key of ['muscles', 'playback', 'rotation']) {
        if (!geo[key]) continue
        expect(geo[key].x, key).toBeGreaterThanOrEqual(geo.card.x)
        expect(geo[key].right, key).toBeLessThanOrEqual(geo.card.right)
        expect(geo[key].y, key).toBeGreaterThanOrEqual(geo.target.bottom)
        expect(geo[key].bottom, key).toBeLessThanOrEqual(geo.card.bottom)
      }
      if (width === 390) await page.screenshot({ path: testInfo.outputPath(`nome-longo-${theme}.png`) })
    }
  }
})
