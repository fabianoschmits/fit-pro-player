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

async function captureMedia(locator) {
  await locator.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await locator.page().waitForTimeout(120)
  const box = await locator.boundingBox()
  expect(box).not.toBeNull()
  return locator.page().screenshot({ clip: box, animations: 'allow', caret: 'hide', scale: 'css' })
}

async function imageMetrics(page, screenshots) {
  return page.evaluate(async encoded => {
    const decode = async base64 => {
      const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0))
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const canvas = document.createElement('canvas')
      canvas.width = bitmap.width
      canvas.height = bitmap.height
      const context = canvas.getContext('2d', { willReadFrequently: true })
      context.drawImage(bitmap, 0, 0)
      return context.getImageData(0, 0, canvas.width, canvas.height)
    }
    const images = await Promise.all(encoded.map(decode))
    const first = images[0]
    let lit = 0
    let minX = first.width
    let maxX = -1
    let minY = first.height
    let maxY = -1
    for (let y = 0; y < first.height; y += 2) {
      for (let x = 0; x < first.width; x += 2) {
        const offset = (y * first.width + x) * 4
        if (Math.max(first.data[offset], first.data[offset + 1], first.data[offset + 2]) <= 24) continue
        lit += 1
        minX = Math.min(minX, x)
        maxX = Math.max(maxX, x)
        minY = Math.min(minY, y)
        maxY = Math.max(maxY, y)
      }
    }
    let changed = 0
    if (images[1]) {
      let different = 0
      let samples = 0
      for (let offset = 0; offset < first.data.length; offset += 16) {
        samples += 1
        const delta = Math.max(
          Math.abs(first.data[offset] - images[1].data[offset]),
          Math.abs(first.data[offset + 1] - images[1].data[offset + 1]),
          Math.abs(first.data[offset + 2] - images[1].data[offset + 2]),
        )
        if (delta > 24) different += 1
      }
      changed = different / samples
    }
    const samples = Math.ceil(first.width / 2) * Math.ceil(first.height / 2)
    return {
      width: first.width,
      height: first.height,
      coverage: lit / samples,
      left: minX / first.width,
      right: (maxX + 1) / first.width,
      top: minY / first.height,
      bottom: (maxY + 1) / first.height,
      changed,
    }
  }, screenshots.map(screenshot => screenshot.toString('base64')))
}

function expectAvatarMetrics(metrics, minCoverage = 0.02) {
  expect(metrics.coverage, JSON.stringify(metrics)).toBeGreaterThan(minCoverage)
  expect(metrics.right - metrics.left, JSON.stringify(metrics)).toBeGreaterThan(0.35)
  expect(metrics.bottom - metrics.top, JSON.stringify(metrics)).toBeGreaterThan(0.25)
}

async function expectAvatarAnimating(locator) {
  const firstFrame = Number(await locator.getAttribute('data-exercise-3d-frame'))
  const first = await captureMedia(locator)
  await locator.page().waitForTimeout(850)
  const secondFrame = Number(await locator.getAttribute('data-exercise-3d-frame'))
  const second = await captureMedia(locator)
  const metrics = await imageMetrics(locator.page(), [first, second])
  expectAvatarMetrics(metrics)
  expect(secondFrame, `frame ${firstFrame} -> ${secondFrame}`).not.toBe(firstFrame)
  expect(metrics.changed, JSON.stringify(metrics)).toBeGreaterThan(0.001)
  await expect(locator).toHaveAttribute('data-exercise-3d-playing', 'true')
}

async function openExecution(page, state) {
  await seed(page, { state })
  await page.goto('/#/home')
  await openMainNavigation(page)
  await page.locator('[data-tab-key="start"]').click()
  await startWorkoutExecution(page)
}

test('mapped exercises use auto-orbit 3D in workout execution, locked by default', async ({ page }) => {
  test.setTimeout(600000)
  await page.setViewportSize({ width: 390, height: 844 })
  const state = stateFixture()
  state.mediaSize = 'full'
  state.routines[0].ex = [
    ...MAPPED.map(([id]) => ({ id, sets: 1, reps: 10, weight: 20 })),
    { id: '0006', sets: 1, reps: 10, weight: 20 },
  ]
  await page.route('**/exercise-3d/**/clips/barbell-bench-press-male.bin', async route => {
    // Long enough to observe the black loading state, but below the 7s
    // per-asset timeout that intentionally aborts and retries stalled loads.
    await new Promise(resolve => setTimeout(resolve, 5000))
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
  await expect(media).toHaveAttribute('data-exercise-3d-female-apex', 'smooth')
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

test('collapsed thumbnails stay previous and fixed-camera 3D executes only when expanded', async ({ page }) => {
  test.setTimeout(420000)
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

  // Exercise page/catalogue: collapsed rows keep the BodyMap muscle thumb.
  await page.goto('/#/library')
  await page.getByRole('searchbox').fill('supino com barra')
  await expect(page.locator('.library-list [data-exercise-3d]')).toHaveCount(0)
  await expect(page.locator('.library-list .exercise-muscle-thumb').first()).toBeVisible()
  await expect(page.getByRole('button', { name: /rotação/i })).toHaveCount(0)

  // Detail sheet opened by tapping the row: expanded media executes in 3D.
  await page.locator('.library-list .picker-item-main').first().click()
  await expectFixedReady(page.locator('.ex-detail [data-exercise-3d="0025"]'))
  await expectAvatarAnimating(page.locator('.ex-detail [data-exercise-3d="0025"]'))
  await page.keyboard.press('Escape')
  await expect(page.locator('.ex-detail')).toHaveCount(0)

  // Plan/routine card: collapsed BodyMap thumbnail, expanded fixed-camera 3D.
  await page.goto('/#/plan/r/e2e-routine')
  await expect(page.locator('.training-exercise-card [data-exercise-3d]')).toHaveCount(0)
  await expect(page.locator('.training-exercise-card .exercise-muscle-thumb').first()).toBeVisible()
  await page.locator('.training-exercise-card .routine-item-main').first().click()
  await expectFixedReady(page.locator('.training-exercise-details [data-exercise-3d="0025"]'))
  await expectAvatarAnimating(page.locator('.training-exercise-details [data-exercise-3d="0025"]'))
  await expect(page.locator('.training-exercise-card').nth(1).locator('[data-exercise-3d]')).toHaveCount(0)


  // Personal exercise picker: collapsed BodyMap row, expanded 3D preview.
  await page.getByRole('button', { name: 'Adicionar exercício', exact: true }).click()
  await page.getByRole('searchbox').fill('elevação lateral com halteres')
  const pickerRow = page.locator('.exercise-picker-list .picker-item').first()
  await expect(pickerRow.locator('[data-exercise-3d]')).toHaveCount(0)
  await expect(pickerRow.locator('.exercise-muscle-thumb')).toBeVisible()
  await pickerRow.locator('.picker-item-main').click()
  await expectFixedReady(page.locator('.exercise-picker-preview [data-exercise-3d="0334"]'))
  await expectAvatarAnimating(page.locator('.exercise-picker-preview [data-exercise-3d="0334"]'))
  await page.keyboard.press('Escape')

  // History detail: BodyMap row thumbnail, expanded 3D; sprite-only stays sprite.
  await page.goto('/#/progress/history?workout=history-3d')
  const history = page.getByRole('dialog').last()
  await expect(history).toBeVisible()
  await expect(history.locator('.workout-entry-toggle [data-exercise-3d]')).toHaveCount(0)
  await expect(history.locator('.workout-entry-toggle .exercise-muscle-thumb').first()).toBeVisible()
  await history.locator('.workout-entry-toggle').first().click()
  await expectFixedReady(history.locator('.workout-entry-motion [data-exercise-3d="0334"]'))
  await expectAvatarAnimating(history.locator('.workout-entry-motion [data-exercise-3d="0334"]'))
  const spriteOnlyEntry = history.locator('.workout-entry-detail').nth(1)
  await expect(spriteOnlyEntry.locator('[data-exercise-3d]')).toHaveCount(0)
  await spriteOnlyEntry.locator('.workout-entry-toggle').click()
  await expect(spriteOnlyEntry.locator('.exercise-guide-motion, .exercise-muscle-static')).toBeVisible()
  await expect(page.getByRole('button', { name: /rotação/i })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
})

test('transient 3D failure recovers and revisiting expanded exercise does not stick on sprite', async ({ page }) => {
  test.setTimeout(240000)
  await page.setViewportSize({ width: 393, height: 852 })
  const state = stateFixture()
  state.workouts = [{
    id: 'history-revisit-3d',
    d: '2026-12-04',
    name: 'Dia de Peito',
    durationMs: 60000,
    entries: [{ id: '0025', target: { sets: 3, reps: 10, weight: 40 }, sets: [{ done: true, w: 40, r: 10 }] }],
  }]
  await seed(page, { state })

  let clipAvailable = false
  await page.route('**/exercise-3d/**/clips/barbell-bench-press-male.bin', async route => {
    if (clipAvailable) await route.continue()
    else await route.abort()
  })

  await page.goto('/#/library')
  await page.getByRole('searchbox').fill('supino com barra')
  await page.locator('.library-list .picker-item-main').first().click()
  const detail = page.locator('.ex-detail [data-exercise-3d="0025"]')
  await expect.poll(() => detail.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('error')
  await expect(detail.locator('.exercise-guide-motion')).toBeVisible()

  // The same mounted surface must recover when the transient failure clears;
  // it cannot remain trapped on the old sprite until a full app reload.
  clipAvailable = true
  await page.evaluate(() => {
    window.dispatchEvent(new Event('online'))
    window.dispatchEvent(new Event('focus'))
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(() => detail.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
  await expect(detail.locator('.exercise-guide-motion')).toHaveCount(0)
  await expectAvatarAnimating(detail)

  // Leave and return repeatedly through detail and history. Every expanded
  // visit must be the executing avatar, never the old sprite again.
  for (let visit = 0; visit < 3; visit += 1) {
    await page.keyboard.press('Escape')
    await expect(page.locator('.ex-detail')).toHaveCount(0)
    await page.locator('.library-list .picker-item-main').first().click()
    const revisited = page.locator('.ex-detail [data-exercise-3d="0025"]')
    await expect.poll(() => revisited.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
    await expect(revisited.locator('.exercise-guide-motion')).toHaveCount(0)
  }
  await page.keyboard.press('Escape')

  await page.goto('/#/progress/history?workout=history-revisit-3d')
  const history = page.getByRole('dialog').last()
  const entry = history.locator('.workout-entry-detail').first()
  for (let visit = 0; visit < 3; visit += 1) {
    await entry.locator('.workout-entry-toggle').click()
    const expanded = history.locator('.workout-entry-motion [data-exercise-3d="0025"]')
    await expect.poll(() => expanded.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
    await expect(expanded.locator('.exercise-guide-motion')).toHaveCount(0)
    await entry.locator('.workout-entry-toggle').click()
    await expect(history.locator('.workout-entry-motion')).toHaveCount(0)
  }
})

test('history expanded media wins over competing thumbnails and renders avatar pixels', async ({ page }) => {
  test.setTimeout(240000)
  await page.setViewportSize({ width: 393, height: 852 })
  const state = stateFixture()
  const ids = ['0025', '0314', '0227', '0334', '0201', '0047', '0289', '0308', '0006']
  state.workouts = [{
    id: 'history-expanded-3d',
    d: '2026-12-04',
    name: 'Dia de Peito',
    durationMs: 60000,
    entries: ids.map(id => ({
      id,
      target: { sets: 3, reps: 10, weight: 40 },
      sets: [{ done: true, w: 40, r: 10 }],
    })),
  }]
  await seed(page, { state })
  await page.goto('/#/progress/history?workout=history-expanded-3d')
  const history = page.getByRole('dialog').last()
  await expect(history).toBeVisible()
  await expect(history.locator('.workout-entry-toggle [data-exercise-3d]')).toHaveCount(0)
  await expect(history.locator('.workout-entry-toggle .exercise-muscle-thumb')).toHaveCount(ids.length)

  const entries = history.locator('.workout-entry-detail')
  await entries.nth(0).locator('.workout-entry-toggle').click()
  const expanded = history.locator('.workout-entry-motion [data-exercise-3d="0025"]')
  await expect.poll(() => expanded.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
  await expectAvatarAnimating(expanded)
  await expect(entries.nth(0).locator('.workout-entry-toggle .exercise-muscle-thumb')).toBeVisible()
  await expect(entries.nth(2).locator('.workout-entry-toggle .exercise-muscle-thumb')).toBeVisible()

  // Recolher, rolar o sheet e trocar o exercício expandido não pode deixar
  // uma área preta permanente nem quebrar as miniaturas concorrentes.
  await entries.nth(0).locator('.workout-entry-toggle').click()
  await expect(history.locator('.workout-entry-motion')).toHaveCount(0)
  await entries.nth(1).locator('.workout-entry-toggle').scrollIntoViewIfNeeded()
  await entries.nth(1).locator('.workout-entry-toggle').click()
  const second = history.locator('.workout-entry-motion [data-exercise-3d="0314"]')
  await expect.poll(() => second.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
  await expectAvatarAnimating(second)
})


test('landing preview and player demo execute fixed-camera 3D with visible pixels', async ({ page, browser }) => {
  test.setTimeout(360000)
  await page.setViewportSize({ width: 393, height: 852 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = stateFixture()
  await seed(page, { state, authenticated: false, guest: false, entered: false })
  await page.goto('/#/')
  const landing = page.locator('.wp-media [data-exercise-3d]').first()
  await landing.scrollIntoViewIfNeeded()
  await expect.poll(() => landing.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
  await expect(landing).toHaveAttribute('data-exercise-3d-camera', 'fixed')
  await expect(landing).toHaveAttribute('data-exercise-3d-rotation', 'none')
  await expectAvatarAnimating(landing)

  const demoContext = await browser.newContext()
  const demoPage = await demoContext.newPage()
  await demoPage.setViewportSize({ width: 393, height: 852 })
  await demoPage.emulateMedia({ reducedMotion: 'reduce' })
  await seed(demoPage, { authenticated: true, roles: ['admin'] })
  await demoPage.goto('/#/console/laboratory/players')
  const demo = demoPage.locator('.wpl-preview .wpl-exercise-demo [data-exercise-3d]').first()
  await demo.scrollIntoViewIfNeeded()
  await expect.poll(() => demo.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
  await expect(demo).toHaveAttribute('data-exercise-3d-camera', 'fixed')
  await expect(demo).toHaveAttribute('data-exercise-3d-rotation', 'none')
  // The laboratory demo is intentionally paused in preparation; its own
  // "Ver movimento" control starts the fixed-camera loop.
  await demoPage.getByRole('button', { name: 'Reproduzir demonstração', exact: true }).click()
  await expectAvatarAnimating(demo)
  await demoContext.close()
})


test('configure exercise sheet executes fixed-camera 3D with visible pixels', async ({ page }) => {
  test.setTimeout(240000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = stateFixture()
  state.routines[0].ex = [{ id: '0025', sets: 3, reps: 10, weight: 40 }]
  await seed(page, { state })
  await page.goto('/#/plan/r/e2e-routine')
  await expect(page.locator('.training-exercise-card [data-exercise-3d]')).toHaveCount(0)
  await page.locator('.training-exercise-card').first().getByRole('button', { name: 'Mais', exact: true }).click()
  await page.getByRole('button', { name: 'Editar', exact: true }).click()
  const configure = page.getByRole('dialog').last()
  const media = configure.locator('[data-exercise-3d="0025"]')
  await expect.poll(() => media.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
  await expect(media).toHaveAttribute('data-exercise-3d-camera', 'fixed')
  await expect(media).toHaveAttribute('data-exercise-3d-rotation', 'none')
  await expectAvatarAnimating(media)
})


test('sequential expanded exercises reuse WebGL contexts instead of exhausting them', async ({ page }) => {
  test.setTimeout(300000)
  await page.setViewportSize({ width: 393, height: 852 })
  const ids = [...MAPPED.map(([id]) => id), '0027', '0294']
  const state = stateFixture()
  state.workouts = [{
    id: 'history-sequential-3d',
    d: '2026-12-04',
    name: 'Sequência 3D',
    durationMs: 60000,
    entries: ids.map(id => ({ id, target: { sets: 3, reps: 10, weight: 40 }, sets: [{ done: true, w: 40, r: 10 }] })),
  }]
  await seed(page, { state })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    const canvases = new WeakSet()
    window.__fppWebglContexts = 0
    HTMLCanvasElement.prototype.getContext = function getContext(type, ...args) {
      const context = original.call(this, type, ...args)
      if (context && (type === 'webgl2' || type === 'webgl') && !canvases.has(this)) {
        canvases.add(this)
        window.__fppWebglContexts += 1
      }
      return context
    }
  })
  await page.goto('/#/progress/history?workout=history-sequential-3d')
  const history = page.getByRole('dialog').last()
  const entries = history.locator('.workout-entry-detail')
  await expect(entries).toHaveCount(ids.length)

  for (const [index, id] of ids.entries()) {
    const toggle = entries.nth(index).locator('.workout-entry-toggle')
    await toggle.scrollIntoViewIfNeeded()
    await toggle.click()
    const media = history.locator(`.workout-entry-motion [data-exercise-3d="${id}"]`)
    await expect.poll(() => media.getAttribute('data-exercise-3d-status'), { timeout: 30000 }).toBe('ready')
    await expect(media.locator('.exercise-media-3d-loading')).toHaveCount(0)
    await toggle.click()
    await expect(history.locator('.workout-entry-motion')).toHaveCount(0)
  }

  // One probe plus a small reusable pool is enough for a phone. Creating a
  // fresh context for every exercise is what leaves later exercises spinning
  // on iOS after the first few have loaded.
  expect(await page.evaluate(() => window.__fppWebglContexts)).toBeLessThanOrEqual(5)
})

test('a stalled shared 3D asset does not poison later exercises', async ({ page }) => {
  test.setTimeout(180000)
  await page.setViewportSize({ width: 393, height: 852 })
  await seed(page, { state: stateFixture() })
  let stalled = true
  await page.route('**/exercise-3d/**/rigs/exercise-human-v2-grip-male.bin', async route => {
    if (stalled) {
      stalled = false
      await new Promise(resolve => setTimeout(resolve, 60000))
    }
    await route.continue().catch(() => {})
  })

  await page.goto('/#/library')
  await page.getByRole('searchbox').fill('levantamento terra com barra')
  await page.locator('.library-list .picker-item-main').first().click()
  const media = page.locator('.ex-detail [data-exercise-3d="0032"]')
  await expect.poll(() => media.getAttribute('data-exercise-3d-status'), { timeout: 45000 }).toBe('ready')
  await expect(media.locator('.exercise-media-3d-loading')).toHaveCount(0)
  await expectAvatarAnimating(media)
})
