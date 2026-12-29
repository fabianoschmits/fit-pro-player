import { test, expect } from '@playwright/test'
import { seed, stateFixture } from './fixtures.test.js'

// The Settings > Appearance body-diagram choice drives the 3D avatar in
// workout execution (and expanded media), without rewriting profile.sex.
test('body diagram choice in Settings flips the execution avatar both ways and persists', async ({ page }, testInfo) => {
  test.setTimeout(120000)
  const state = stateFixture() // profile.sex male, body male, never chose
  state.active = { id: 'diagram-session', d: '2026-10-21', name: 'Treino', routineId: 'e2e-routine', start: Date.now(), durationMs: 0, cur: 0,
    entries: [{ id: '0025', target: { mode: 'reps', bodyweight: false, weight: 87.5, reps: 6, rest: 90 }, sets: [{ w: 87.5, r: 6, done: false }] },
              { id: '0043', target: { mode: 'reps', bodyweight: false, weight: 60, reps: 8, rest: 90 }, sets: [{ w: 60, r: 8, done: false }] }] }
  await seed(page, { authenticated: true, state })
  await page.setViewportSize({ width: 390, height: 844 })

  const executionSex = () => page.locator('[data-exercise-3d-mode="execution"]').first().getAttribute('data-exercise-3d-sex')

  await page.goto('/#/workout')
  await expect(page.locator('[data-exercise-3d-mode="execution"]').first()).toBeVisible()
  expect(await executionSex()).toBe('male')
  await page.screenshot({ path: testInfo.outputPath('execucao-avatar-masculino.png') })

  // Choose the female diagram in Settings > Appearance.
  await page.goto('/#/settings?section=appearance')
  const row = page.locator('.lrow', { hasText: 'Diagrama do corpo' })
  await row.getByRole('button', { name: 'Feminino' }).click()
  await expect(row.getByRole('button', { name: 'Feminino' })).toHaveAttribute('aria-pressed', 'true')

  // Back to the running workout: the avatar is now female, same session.
  await page.goto('/#/workout')
  await expect(page.locator('[data-exercise-3d-mode="execution"]').first()).toBeVisible()
  await expect.poll(executionSex).toBe('female')
  await page.screenshot({ path: testInfo.outputPath('execucao-avatar-feminino.png') })

  // Expanded media in the library follows the same choice.
  await page.goto('/#/library')
  await page.locator('.library-list .picker-item').first().click()
  const expanded = page.locator('[data-exercise-3d-mode="fixed"]').first()
  await expect(expanded).toBeVisible()
  await expect.poll(() => expanded.getAttribute('data-exercise-3d-sex')).toBe('female')

  // Persistence: reload keeps the female avatar in execution.
  await page.goto('/#/workout')
  await page.reload()
  await expect(page.locator('[data-exercise-3d-mode="execution"]').first()).toBeVisible()
  await expect.poll(executionSex).toBe('female')

  // Choosing male again flips it back.
  await page.goto('/#/settings?section=appearance')
  const rowAgain = page.locator('.lrow', { hasText: 'Diagrama do corpo' })
  await rowAgain.getByRole('button', { name: 'Masculino' }).click()
  await page.goto('/#/workout')
  await expect(page.locator('[data-exercise-3d-mode="execution"]').first()).toBeVisible()
  await expect.poll(executionSex).toBe('male')
})

test('a saved diagram differing from profile sex already drives the avatar', async ({ page }) => {
  test.setTimeout(120000)
  const state = stateFixture()
  state.body = 'female' // chosen before the explicit flag existed
  state.active = { id: 'diagram-legacy', d: '2026-10-21', name: 'Treino', routineId: 'e2e-routine', start: Date.now(), durationMs: 0, cur: 0,
    entries: [{ id: '0025', target: { mode: 'reps', bodyweight: false, weight: 87.5, reps: 6, rest: 90 }, sets: [{ w: 87.5, r: 6, done: false }] }] }
  await seed(page, { authenticated: true, state })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/workout')
  const media = page.locator('[data-exercise-3d-mode="execution"]').first()
  await expect(media).toBeVisible()
  await expect.poll(() => media.getAttribute('data-exercise-3d-sex')).toBe('female')
})
