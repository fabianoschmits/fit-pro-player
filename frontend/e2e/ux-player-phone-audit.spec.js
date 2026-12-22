import { test, expect } from '@playwright/test'
import { seed, stateFixture } from './fixtures.test.js'

const entry = (id, target = {}, sets = [{ w: 120.5, r: 12, rir: 2, done: false }]) => ({
  id, target: { mode: 'reps', bodyweight: false, weight: 120.5, reps: 12, rest: 90, effort: 'rir', ...target }, sets,
})

for (const width of [320, 360, 390, 1440]) for (const theme of ['dark', 'light']) {
  test(`player values and metric help remain readable and tappable at ${width}px ${theme}`, async ({ page }, info) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.setViewportSize({ width, height: 720 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const state = stateFixture()
    state.theme = theme
    state.displayUnit = 'lb'
    state.active = { id: 'phone-player-audit', d: '2026-12-21', name: 'Treino de força e técnica', routineId: 'e2e-routine', start: Date.now(), cur: 0, entries: [entry('0292')] }
    await seed(page, { state })
    await page.goto('/#/workout')
    const controls = page.locator('.wp-current-controls')
    await expect(controls).toBeVisible()
    const clipped = await controls.locator('input').evaluateAll(inputs => inputs.flatMap(input => {
      const style = getComputedStyle(input), context = document.createElement('canvas').getContext('2d')
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const available = input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      return context.measureText(input.value).width > available + 1 ? [{ label: input.getAttribute('aria-label'), value: input.value, available }] : []
    }))
    await page.screenshot({ path: info.outputPath(`player-${width}-${theme}.png`), fullPage: true })
    expect(clipped, 'Entire numeric values must fit without horizontal input scrolling').toEqual([])
    expect(await controls.locator('button').evaluateAll(buttons => buttons.filter(button => !button.disabled).every(button => {
      const box = button.getBoundingClientRect()
      return box.width >= 44 && box.height >= 44
    })), 'Metric actions need 44px touch targets').toBe(true)
    expect(await controls.locator('.wp-metric-label').evaluateAll(labels => labels.every(label => parseFloat(getComputedStyle(label).fontSize) >= 12)), 'Metric labels remain readable').toBe(true)
    const load = controls.getByRole('textbox', { name: 'Peso (lb)', exact: true })
    expect(Number(await load.inputValue())).toBeCloseTo(265.657026, 1)
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gym_state_v1')).active.entries[0].sets[0].w)).toBe(120.5)
    await controls.getByRole('button', { name: 'Repetições', exact: true }).click()
    await expect(page.getByRole('tooltip')).toContainText('Quantidade de vezes')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await controls.getByRole('button', { name: 'RIR', exact: true }).click()
    await expect(page.getByRole('tooltip')).toContainText('Repetições em reserva')
    await page.keyboard.press('Escape')
    await load.fill('50,25')
    await load.blur()
    await expect(load).toHaveValue('50.25')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
    expect(errors).toEqual([])
  })
}
