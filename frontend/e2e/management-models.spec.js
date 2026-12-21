import { test, expect } from '@playwright/test'
import { seed, stateFixture } from './fixtures.test.js'

const title = 'Hipertrofia para iniciantes com progressão de força e condicionamento'
const model = {
  id: '33333333-3333-4333-8333-333333333333',
  title,
  objective: 'Força e hipertrofia',
  workout_count: 3,
  student_count: 2,
  weekly_plan: { monday: [{ exerciseId: '0025', sets: 3, reps: 10, load: 25, rest: 90 }] },
}

for (const width of [320, 390, 1440]) test(`model library keeps names readable and artwork bounded at ${width}px`, async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Explicit viewport matrix')
  await page.setViewportSize({ width, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = stateFixture()
  state.accent = 'teal'
  await seed(page, { professional: true, state, rpc: {
    professional_programs_page: { items: [model], total: 1, offset: 0, has_more: false },
  } })
  await page.goto('/#/professional/templates')
  await expect(page.getByRole('heading', { name: 'Modelos', level: 1, exact: true })).toBeVisible()
  const row = page.locator('.management-record').filter({ hasText: title })
  await expect(row).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath(`models-${width}.png`), fullPage: true })
  const bounds = await row.evaluate(element => {
    const artwork = element.querySelector('.management-template-icon').getBoundingClientRect()
    const text = element.querySelector('strong').getBoundingClientRect()
    return { artworkWidth: artwork.width, artworkHeight: artwork.height, textWidth: text.width, height: element.getBoundingClientRect().height }
  })
  expect(bounds.artworkWidth).toBeLessThanOrEqual(52)
  expect(bounds.artworkHeight).toBeLessThanOrEqual(56)
  expect(bounds.textWidth).toBeGreaterThanOrEqual(width === 320 ? 175 : 220)
  expect(bounds.height).toBeLessThanOrEqual(width === 320 ? 190 : 155)
  await expect(row).toContainText('3 treinos')
  await expect(row).toContainText('2 alunos')
  await expect(row).toContainText('Força e hipertrofia')
  await expect(page.getByRole('button', { name: 'Ativos', exact: true })).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
})

test('model archive and search keep explicit state and useful empty guidance', async ({ page }) => {
  const requests = []
  await seed(page, { professional: true, rpc: {
    professional_programs_page: args => {
      requests.push(args)
      return { items: args.p_search ? [] : [{ ...model, archived: Boolean(args.p_archived) }], total: args.p_search ? 0 : 1, offset: 0, has_more: false }
    },
  } })
  await page.goto('/#/professional/templates')
  await expect(page.getByRole('heading', { name: 'Modelos', level: 1, exact: true })).toBeVisible()
  await expect(page.locator('.management-record')).toHaveCount(1)
  await page.getByRole('button', { name: 'Arquivados', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Arquivados', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => requests.at(-1)?.p_archived).toBe(true)
  await page.getByRole('textbox', { name: 'Buscar modelo', exact: true }).fill('sem correspondência')
  await expect(page.getByText('Nenhum modelo encontrado.', { exact: true })).toBeVisible()
  await expect(page.getByText('Tente outro nome ou limpe a busca.', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Limpar busca', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Buscar modelo', exact: true })).toHaveValue('')
  await expect(page.locator('.management-record')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Arquivados', exact: true })).toHaveAttribute('aria-pressed', 'true')
})
