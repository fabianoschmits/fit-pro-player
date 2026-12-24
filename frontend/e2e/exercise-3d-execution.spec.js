import { test, expect } from '@playwright/test'
import { seed, stateFixture, openMainNavigation, startWorkoutExecution } from './fixtures.test.js'

const MAPPED = [
  ['0025', 'barbell-bench-press'],
  ['0043', 'barbell-squat'],
  ['0032', 'barbell-deadlift'],
  ['0198', 'lat-pulldown'],
  ['0334', 'dumbbell-lateral-raise'],
  ['1722', 'cable-rope-overhead-tricep-extension'],
  ['0178', 'cable-low-single-arm-lateral-raise'],
  ['0431', 'dumbbell-step-up-low'],
  ['0603', 'selectorized-overhead-press-machine'],
  ['2138', 'indoor-cycling-spin'],
]

async function openExecution(page, state) {
  await seed(page, { state })
  await page.goto('/#/home')
  await openMainNavigation(page)
  await page.locator('[data-tab-key="start"]').click()
  await startWorkoutExecution(page)
}

test('mapped exercises use auto-orbit 3D in workout execution, locked by default', async ({ page }) => {
  test.setTimeout(360000)
  await page.setViewportSize({ width: 390, height: 844 })
  const state = stateFixture()
  state.mediaSize = 'full'
  state.routines[0].ex = [
    ...MAPPED.map(([id]) => ({ id, sets: 1, reps: 10, weight: 20 })),
    { id: '0006', sets: 1, reps: 10, weight: 20 },
  ]
  await page.route('**/exercise-3d/**/clips/barbell-bench-press-male.bin', async route => {
    await new Promise(resolve => setTimeout(resolve, 10000))
    await route.continue()
  })
  await openExecution(page, state)

  for (const [index, [id, clip]] of MAPPED.entries()) {
    const media = page.locator(`[data-exercise-3d="${id}"][data-exercise-3d-mode="execution"]`)
    await expect(media).toHaveAttribute('data-exercise-3d-clip', clip)
    await expect(media).toHaveAttribute('data-exercise-3d-sex', 'male')
    await expect(media).toHaveAttribute('data-exercise-3d-rotation', 'locked')
    if (index === 0) {
      await expect(media).toHaveAttribute('data-exercise-3d-status', 'loading')
      await expect(media.locator('.exercise-media-3d-loading')).toBeVisible()
      await expect(media.locator('.exercise-guide-motion, .exercise-muscle-static')).toHaveCount(0)
      await expect(media).toHaveCSS('background-color', 'rgb(0, 0, 0)')
    }
    await expect.poll(() => media.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
    const rotationButton = media.getByRole('button', { name: 'Liberar rotação' })
    await expect(rotationButton).toBeVisible()
    await expect(rotationButton).toHaveText('')
    await expect(rotationButton).toHaveAttribute('aria-pressed', 'false')
    await expect(media).toHaveAttribute('data-exercise-3d-shorts', 'grey-short')
    await expect(media).toHaveAttribute('data-exercise-3d-shorts-style', 'body-shell')
  await expect(media).toHaveAttribute('data-exercise-3d-muscle-highlight', 'none')
    await expect(rotationButton).toHaveCSS('border-top-width', '0px')
    await expect(rotationButton).toHaveCSS('border-right-width', '0px')
    await expect(rotationButton).toHaveCSS('border-bottom-width', '0px')
    await expect(rotationButton).toHaveCSS('border-left-width', '0px')
    await expect(rotationButton).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(rotationButton).toHaveCSS('box-shadow', 'none')
    const [mediaBox, buttonBox] = await Promise.all([media.boundingBox(), rotationButton.boundingBox()])
    expect(buttonBox.width).toBeLessThanOrEqual(44)
    expect(buttonBox.height).toBeLessThanOrEqual(44)
    expect(buttonBox.x - mediaBox.x).toBeLessThanOrEqual(52)
    expect(Math.abs((buttonBox.y + buttonBox.height) - (mediaBox.y + mediaBox.height))).toBeLessThanOrEqual(2)
    await expect(media.locator('canvas')).toHaveCSS('touch-action', 'pan-y')
    if (index === 0) {
      // Existing execution options remain in place.
      await expect(page.locator('.wp-media-card .media-muscles')).toBeVisible()
      await page.locator('.wp-media-card .media-muscles').click()
      await expect(page.locator('.media-muscles-pop')).toBeVisible()
      await page.locator('.media-muscles-close').click()
      await expect(page.locator('.media-muscles-pop')).toHaveCount(0)
      await expect(page.locator('.wp-media-card .media-playback')).toBeVisible()
      await expect(page.locator('.wp-current-controls')).toBeVisible()
    }
    if (index < MAPPED.length) {
      await page.getByRole('button', { name: 'Próximo exercício' }).click()
    }
  }

  // The next, unmapped exercise keeps the current animation and has no 3D.
  await expect(page.locator('[data-exercise-3d][data-exercise-3d-mode="execution"]')).toHaveCount(0)
  await expect(page.locator('.wp-media-card .exercise-guide-motion, .wp-media-card .exercise-muscle-static')).toBeVisible()
})

test('female light execution unlocks rotation and falls back when the clip fails', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 390, height: 844 })
  const state = stateFixture()
  state.theme = 'light'
  state.body = 'female'
  state.profile.sex = 'female'
  state.mediaSize = 'full'
  state.routines[0].ex = [{ id: '0334', sets: 1, reps: 10, weight: 8 }]
  await openExecution(page, state)

  const media = page.locator('[data-exercise-3d="0334"][data-exercise-3d-mode="execution"]')
  await expect(media).toHaveAttribute('data-exercise-3d-sex', 'female')
  await expect(media).toHaveAttribute('data-exercise-3d-shorts', 'grey-tight-short')
  await expect(media).toHaveAttribute('data-exercise-3d-shorts-style', 'body-shell')
  await expect(media).toHaveAttribute('data-exercise-3d-muscle-highlight', 'none')
  await expect.poll(() => media.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
  await expect(media).toHaveCSS('background-color', 'rgb(0, 0, 0)')

  await media.getByRole('button', { name: 'Liberar rotação' }).click()
  await expect(media).toHaveAttribute('data-exercise-3d-rotation', 'unlocked')
  await expect(media.getByRole('button', { name: 'Bloquear rotação' })).toHaveAttribute('aria-pressed', 'true')
  await expect(media.getByRole('button', { name: 'Bloquear rotação' })).toHaveCSS('border-top-width', '0px')
  await expect(media.getByRole('button', { name: 'Bloquear rotação' })).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(media.locator('canvas')).toHaveCSS('touch-action', 'none')
  const box = await media.locator('canvas').boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2 + 10, { steps: 8 })
  await page.mouse.up()
  await media.getByRole('button', { name: 'Bloquear rotação' }).click()
  await expect(media).toHaveAttribute('data-exercise-3d-rotation', 'locked')
  await expect(media.locator('canvas')).toHaveCSS('touch-action', 'pan-y')

  await page.route('**/exercise-3d/**/clips/dumbbell-lateral-raise-female.bin', route => route.abort())
  await page.reload()
  const failed = page.locator('[data-exercise-3d="0334"][data-exercise-3d-mode="execution"]')
  await expect.poll(() => failed.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('error')
  await expect(failed.locator('.exercise-guide-motion')).toBeVisible()
  await expect(failed.getByRole('button', { name: 'Liberar rotação' })).toHaveCount(0)
})

test('fixed-camera 3D replaces sprites in library, detail, plan card, picker and history', async ({ page }) => {
  test.setTimeout(240000)
  await page.setViewportSize({ width: 390, height: 844 })
  const state = stateFixture()
  state.theme = 'light'
  state.body = 'female'
  state.profile.sex = 'female'
  state.routines[0].ex = [
    { id: '0025', sets: 3, reps: 10, weight: 40 },
    { id: '0006', sets: 2, reps: 12, weight: 0 },
  ]
  state.workouts = [{
    id: 'history-3d',
    d: '2026-12-20',
    name: 'Treino histórico',
    durationMs: 2400000,
    entries: [
      { id: '0334', target: { sets: 3, reps: 12, weight: 8 }, sets: [{ done: true, w: 8, r: 12 }] },
      { id: '0006', target: { sets: 2, reps: 12, weight: 0 }, sets: [{ done: true, w: 0, r: 12 }] },
    ],
  }]
  await seed(page, { state })

  const expectFixedReady = async media => {
    await expect(media).toHaveAttribute('data-exercise-3d-mode', 'fixed')
    await expect(media).toHaveAttribute('data-exercise-3d-camera', 'fixed')
    await expect(media).toHaveAttribute('data-exercise-3d-rotation', 'none')
    await expect(media).toHaveAttribute('data-exercise-3d-sex', 'female')
    await expect(media).toHaveAttribute('data-exercise-3d-shorts', 'grey-tight-short')
    await expect(media).toHaveAttribute('data-exercise-3d-muscle-highlight', 'none')
    await expect.poll(() => media.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
    await expect(media.locator('.exercise-media-3d-rotation')).toHaveCount(0)
    await expect(media.locator('canvas')).toHaveCSS('pointer-events', 'none')
    await expect(media).toHaveCSS('background-color', 'rgb(0, 0, 0)')
  }

  // Exercise page/catalogue: animated fixed-camera thumbnails, bounded players.
  await page.goto('/#/library')
  await page.getByRole('searchbox').fill('supino com barra')
  const libraryThumb = page.locator('.library-list [data-exercise-3d="0025"]')
  await expectFixedReady(libraryThumb)
  expect(await page.locator('[data-exercise-3d-status="ready"]').count()).toBeLessThanOrEqual(8)
  await expect(page.getByRole('button', { name: /rotação/i })).toHaveCount(0)

  // Detail sheet opened by tapping through the thumbnail.
  await page.locator('.library-list .picker-item-main').first().click()
  await expectFixedReady(page.locator('.ex-detail [data-exercise-3d="0025"]'))
  await page.keyboard.press('Escape')
  await expect(page.locator('.ex-detail')).toHaveCount(0)

  // Plan/routine card: thumbnail plus expanded fixed-camera media.
  await page.goto('/#/plan/r/e2e-routine')
  await expectFixedReady(page.locator('.training-exercise-card [data-exercise-3d="0025"]').first())
  await page.locator('.training-exercise-card .routine-item-main').first().click()
  await expectFixedReady(page.locator('.training-exercise-details [data-exercise-3d="0025"]'))
  await expect(page.locator('.training-exercise-card').nth(1).locator('[data-exercise-3d]')).toHaveCount(0)

  // Personal exercise picker: row thumbnail and expanded preview.
  await page.getByRole('button', { name: 'Adicionar exercício', exact: true }).click()
  await page.getByRole('searchbox').fill('elevação lateral com halteres')
  const pickerRow = page.locator('.exercise-picker-list .picker-item').first()
  await expectFixedReady(pickerRow.locator('[data-exercise-3d="0334"]').first())
  await pickerRow.locator('.picker-item-main').click()
  await expectFixedReady(page.locator('.exercise-picker-preview [data-exercise-3d="0334"]'))
  await page.keyboard.press('Escape')

  // History detail: row thumbnail and expanded animation; sprite-only stays sprite.
  await page.goto('/#/progress/history?workout=history-3d')
  const history = page.getByRole('dialog').last()
  await expect(history).toBeVisible()
  await expectFixedReady(history.locator('.workout-entry-toggle [data-exercise-3d="0334"]'))
  await history.locator('.workout-entry-toggle').first().click()
  await expectFixedReady(history.locator('.workout-entry-motion [data-exercise-3d="0334"]'))
  const spriteOnlyEntry = history.locator('.workout-entry-detail').nth(1)
  await expect(spriteOnlyEntry.locator('[data-exercise-3d]')).toHaveCount(0)
  await spriteOnlyEntry.locator('.workout-entry-toggle').click()
  await expect(spriteOnlyEntry.locator('.exercise-guide-motion, .exercise-muscle-static')).toBeVisible()
  await expect(page.getByRole('button', { name: /rotação/i })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
})
