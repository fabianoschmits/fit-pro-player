import { test, expect } from '@playwright/test'
import { seed, stateFixture } from './fixtures.test.js'

test('settings disclosures support keyboard use and keep closed controls out of navigation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seed(page)
  await page.goto('/#/settings')
  const trigger = page.locator('#settings-preferences > .sect-toggle')
  await expect(trigger).toBeVisible()
  const targetId = await trigger.getAttribute('aria-controls')
  expect(targetId).toBeTruthy()
  const panel = page.locator(`[id="${targetId}"]`)
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(panel).toBeHidden()
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(panel).toBeVisible()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(panel.locator('button').first()).toBeVisible()
  await trigger.focus()
  await page.keyboard.press('Space')
  await expect(panel).toBeHidden()
  await expect(panel).toHaveAttribute('inert', '')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('native disclosures keep their content and indicator separate at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seed(page, { state: { ...stateFixture(), simpleMode: false } })
  await page.goto('/#/plan/r/e2e-routine')
  const details = page.locator('.routine-advanced')
  const trigger = details.locator(':scope > summary')
  await expect(trigger).toBeVisible()
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(details).toHaveAttribute('open', '')
  await expect(details.locator('input,button,select').first()).toBeVisible()
  const geometry = await trigger.evaluate(element => ({
    padding: parseFloat(getComputedStyle(element).paddingInlineEnd),
    marker: getComputedStyle(element, '::after').backgroundSize,
    arrowCount: element.querySelectorAll('svg path[d="m5.6 9.4 6.4 6.2 6.4-6.2"]').length,
  }))
  expect(geometry.padding).toBeGreaterThanOrEqual(40)
  expect(geometry.marker).toContain('0px 0px')
  expect(geometry.arrowCount).toBe(0)
  await page.keyboard.press('Enter')
  await expect(details).not.toHaveAttribute('open')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
