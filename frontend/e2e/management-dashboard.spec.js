import { test, expect } from '@playwright/test'
import { seed } from './fixtures.test.js'

for (const width of [320, 390, 1440]) test(`professional dashboard makes next actions and attention readable at ${width}px`, async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Explicit viewport matrix')
  await page.setViewportSize({ width, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const student = { student_user_id: '22222222-2222-4222-8222-222222222222', display_name: 'Ana Carolina Albuquerque de Oliveira e Silva', current_program: { title: 'Progressão de força e condicionamento' }, attention_reasons: ['draft'] }
  await seed(page, { professional: true, rpc: {
    professional_dashboard_summary: { active_students: 12, today_workouts: 1, today: [{ ...student, workout_title: 'Treino de força' }] },
    professional_client_detail: [{ ...student, assignments: [], executions: [] }],
    professional_students_page: { items: [student], total: 1, offset: 0, has_more: false },
    get_professional_insights_context: { items: [], total: 0, hasMore: false, offset: 0 },
  } })
  await page.goto('/#/professional')
  await expect(page.getByRole('heading', { name: 'Área profissional', level: 1, exact: true })).toBeVisible()
  await expect(page.locator('.professional-dashboard-actions').getByRole('link', { name: 'Convidar aluno', exact: true })).toBeVisible()
  await expect(page.locator('.professional-dashboard-actions').getByRole('link', { name: 'Ver alunos', exact: true })).toBeVisible()
  const agenda = page.getByRole('region', { name: 'Agenda de treinos' })
  await expect(agenda.locator('.agenda-session')).toContainText('Treino de força')
  await expect(agenda.locator('.agenda-session')).toHaveAttribute('href', /section=training$/)
  await page.screenshot({ path: testInfo.outputPath(`dashboard-${width}.png`), fullPage: true })
  await agenda.getByRole('button', { name: /Atenção/ }).click()
  await expect(page).toHaveURL(/professional\?view=attention$/)
  await expect(agenda).toContainText('Alterações não enviadas')
  await expect(agenda.locator('.agenda-session')).toHaveAttribute('href', /\/plan$/)
  const row = agenda.locator('.professional-dashboard-row')
  await expect(row).toContainText(student.display_name)
  await expect(page.locator('.professional-insights-preview')).toContainText('Nenhum alerta novo nos registros analisados.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath(`attention-${width}.png`), fullPage: true })
  await row.locator('.agenda-person').click()
  await expect(page).toHaveURL(new RegExp('students/' + student.student_user_id + '$'))
  await expect(page.locator('.student-workspace h1')).toHaveText(student.display_name)
  await page.locator('.student-workspace .management-header .app-header-back').click()
  await expect(page).toHaveURL(/professional\?view=attention$/)
  await expect(agenda.getByRole('button', { name: /Atenção/ })).toHaveAttribute('aria-pressed', 'true')
})
