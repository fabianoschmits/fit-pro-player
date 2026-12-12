import { test, expect } from '@playwright/test'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { seed, stateFixture, USER } from './fixtures.test.js'
import { weeklyState, WEEKLY_NOW } from './weekly-fixtures.js'

const output = resolve(process.cwd(), '../output/mobile-review/personal')
const capture = async (page, name, state, entries, ready) => {
  if (ready) await expect(ready).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), { message: name }).toBe(true)
  const path = resolve(output, `${name}.png`)
  const refreshed = ['home-preserved','weekly','body-compare','photos-guest-editor','photos-guest-preview','workout-all-sets','training-checkin','training-checkin-320','measurement-correction','private-photos-editor','private-photos-preview','private-photo-upload','cycles-list','cycle-editor-info','cycle-editor-blocks','cycle-block'].includes(name)
  if (!existsSync(path) || refreshed) await page.screenshot({ path, fullPage: true })
  entries.push({ name, state, route: new URL(page.url()).hash, width: page.viewportSize().width, file: `${name}.png` })
}
const record = (name, entries, errors) => {
  const path = resolve(output, `manifest-${name}.json`), previous = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')).entries : []
  const merged = new Map(previous.map(entry => [entry.name, entry])); entries.forEach(entry => merged.set(entry.name, entry))
  writeFileSync(path, JSON.stringify({ source: 'Playwright production UI with synthetic local/account transport fixtures', entries: [...merged.values()], pageErrors: errors }, null, 2))
}
async function setup(page, options = {}) {
  mkdirSync(output, { recursive: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.setFixedTime(WEEKLY_NOW)
  await seed(page, options)
  const errors = []; page.on('pageerror', error => errors.push(error.message))
  return errors
}
function richState() {
  const state = weeklyState()
  state.bodyweight = [{ d: '2026-10-20', w: 78 }, { d: '2026-11-09', w: 77 }, { d: '2026-11-18', w: 76 }]
  state.targetW = 73
  state.bodyMeasurements = [{ date: '2026-10-20', values: { chest: 100, waist: 84, abdomen: 88 } }, { date: '2026-11-09', values: { chest: 102, waist: 83, abdomen: 87 } }, { date: '2026-11-18', values: { chest: 103, waist: 82, abdomen: 86 } }]
  state.bodyMeasurementGoals = { waist: 80 }
  state.trainingCheckIns = { A: { version: 1, status: 'answered', reasons: ['fatigue'], note: 'Resposta sintética para revisão visual.' } }
  return state
}
async function closeSheets(page) {
  for (let count = 0; count < 5 && await page.locator('#modal-root [role="dialog"]').count(); count++) {
    await page.keyboard.press('Escape')
    await expect(page.locator('#modal-root .is-closing')).toHaveCount(0)
  }
  await expect(page.locator('#modal-root [role="dialog"]')).toHaveCount(0)
}

test('personal routes and nested body views at 390', async ({ page }) => {
  test.setTimeout(180000)
  const errors = await setup(page, { state: richState() }), entries = []
  try {
    for (const [name, route, selector] of [
      ['home-preserved','/home','.home-view'], ['plan','/plan','.plan-view'], ['routine','/plan/r/e2e-routine','.routine-builder'],
      ['library','/library','.library-list'], ['progress','/progress','.stats-overview'], ['exercise-progress','/progress/exercises','.stats-exercise-card'],
      ['muscle-progress','/progress/muscles','.stats-balance-card'], ['activity-progress','/progress/activity','.stats-activity-card'], ['weight-progress','/progress/weight','.stats-weight-card'],
      ['weekly','/progress/weekly','.weekly-metrics'], ['training-map','/progress/training-map?session=A','.tc-map-workspace'], ['history','/progress/history','.history-list'],
      ['body-checkin','/progress/body','.bp-week-card'], ['body-history','/progress/body?view=history','.bp-evolution-layout'], ['body-compare','/progress/body?view=compare','.bp-compare-layout'],
      ['photos-guest-editor','/progress/photos','.bp-photo-stage'], ['photos-guest-preview','/progress/photos?view=compare','.bp-photo-stage'], ['workout-chooser','/workout','.workout-start-view'],
    ]) {
      if (process.env.FPP_PERSONAL_REFRESH === '1' && !['home-preserved','weekly','body-compare','photos-guest-editor','photos-guest-preview'].includes(name)) continue
      await page.goto('/#' + route)
      await expect.poll(() => new URL(page.url()).hash.split('?')[0]).toBe('#' + route.split('?')[0])
      await capture(page, name, 'normal data; guest photo demonstrator', entries, page.locator(selector).first())
      if (['weekly', 'body-compare'].includes(name)) expect(await page.locator(name === 'weekly' ? '.weekly-date-picker input' : '.bp-date-selectors select').evaluateAll(fields => fields.every(field => parseFloat(getComputedStyle(field).fontSize) >= 16))).toBe(true)
    }
    for (const [alias, canonical] of [['/stats','/progress'],['/history','/progress/history'],['/body-progress','/progress/body'],['/stats/body-progress','/progress/body']]) {
      await page.goto('/#' + alias); await expect.poll(() => new URL(page.url()).hash).toBe('#' + canonical)
      entries.push({ name: 'alias ' + alias, state: 'redirect', alias, route: '#' + alias, canonicalRoute: '#' + canonical, width: 390, file: null })
    }
    expect(errors).toEqual([])
  } finally { record('routes', entries, errors) }
})

test('personal selection sheets, checkin guard and workout at 390 and complex sheets at 320', async ({ page }) => {
  test.setTimeout(180000)
  const state = richState(); state.workouts.find(workout => workout.id === 'B').d = '2026-11-17'
  const errors = await setup(page, { state }), entries = []
  try {
    await page.goto('/#/plan'); await page.locator('.plan-week-grid .plan-day').first().click()
    await capture(page, 'day-assign', 'selection sheet', entries, page.getByRole('dialog').last()); await closeSheets(page)
    await page.goto('/#/home'); await page.locator('.wday').first().click()
    await capture(page, 'day-override', 'selection sheet', entries, page.getByRole('dialog').last()); await closeSheets(page)
    await page.locator('.home-week-block button').filter({ has: page.locator('.icn') }).last().click()
    await capture(page, 'calendar', 'calendar sheet', entries, page.getByRole('dialog').last()); await closeSheets(page)
    await page.goto('/#/library'); await page.locator('.library-list .picker-item-main').first().click()
    await capture(page, 'exercise-detail', 'exercise detail sheet', entries, page.locator('.ex-detail')); await closeSheets(page)
    await page.locator('.library-list .picker-item > .btn').first().click()
    await capture(page, 'add-to-routine', 'destination selection', entries, page.getByRole('dialog').last())
    await page.getByRole('dialog').last().locator('.list .item').first().click()
    await page.setViewportSize({ width: 320, height: 844 })
    await capture(page, 'exercise-config-320', 'exercise form', entries, page.getByRole('dialog').last()); await closeSheets(page)
    await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/#/plan/r/e2e-routine')
    await page.getByRole('button', { name: 'Adicionar exercício', exact: true }).click()
    await capture(page, 'exercise-picker', 'selection sheet', entries, page.locator('.exercise-picker-list')); await closeSheets(page)
    await page.goto('/#/progress/history?workout=A')
    await capture(page, 'workout-history-detail', 'completed workout detail', entries, page.getByRole('dialog').last()); await closeSheets(page)
    await page.goto('/#/progress/body?view=history')
    await page.getByRole('button', { name: /^Circunferência do tórax:/ }).first().click()
    await page.locator('.bp-timeline-row button[aria-label^="Corrigir"]').first().click()
    expect(await page.getByLabel('Medida em centímetros', { exact: true }).evaluate(input => input.getBoundingClientRect().height >= 44 && parseFloat(getComputedStyle(input).fontSize) >= 16)).toBe(true)
    await capture(page, 'measurement-correction', 'measurement form', entries, page.getByRole('dialog').last()); await closeSheets(page)
    await page.goto('/#/progress/training-map?session=A')
    await page.locator('[data-training-checkin-summary]').getByRole('button', { name: 'Mais', exact: true }).click()
    await page.getByRole('dialog').last().getByRole('button', { name: 'Editar resposta', exact: true }).click()
    await capture(page, 'training-checkin', 'answered response editor', entries, page.locator('[data-training-checkin]'))
    await page.setViewportSize({ width: 320, height: 844 })
    await page.locator('[data-training-checkin] textarea').fill('Rascunho sintético ainda em edição')
    page.once('dialog', dialog => dialog.dismiss())
    await page.keyboard.press('Escape'); await expect(page.locator('[data-training-checkin] textarea')).toHaveValue('Rascunho sintético ainda em edição')
    expect(await page.locator('.training-checkin-privacy-row').evaluate(row => { const [title, summary] = [...row.children].map(child => child.getBoundingClientRect()); return title.bottom <= summary.top + 1 })).toBe(true)
    await capture(page, 'training-checkin-320', 'dirty dismissal refused', entries, page.locator('[data-training-checkin]'))
    await page.locator('[data-training-checkin] .lrow').click()
    await capture(page, 'training-checkin-privacy-320', 'private guest response', entries, page.getByRole('dialog').last())
    page.once('dialog', dialog => dialog.accept()); await page.keyboard.press('Escape'); await expect(page.locator('[data-training-checkin]')).toHaveCount(0)
    expect(errors).toEqual([])
  } finally { record('surfaces', entries, errors) }
})

test('timer Flex preview and workout conclusion at 390 and 320', async ({ page }) => {
  test.setTimeout(90000)
  const state = stateFixture(); state.profile.preferredWorkoutMinutes = 60; state.notifications = { rest: false, timedSet: false }
  state.routines[0].ex = ['0025','0047','0294','0201','0043','0652'].map(id => ({ id, sets: 4, reps: 10, weight: 20, rest: 90 }))
  const errors = await setup(page, { state }), entries = []
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('gym_state_v1')))
  try {
    await page.goto('/#/workout'); await page.getByRole('button', { name: 'Começar Treino de teste', exact: true }).click()
    await page.locator('.active-workout').getByRole('button', { name: 'Começar treino', exact: true }).click()
    await page.getByRole('button', { name: '20 min', exact: true }).click(); await page.getByRole('button', { name: 'Confirmar duração', exact: true }).click()
    await capture(page, 'flex-preview', 'real prepared session review', entries, page.locator('.fpp-flex-confirm'))
    await page.setViewportSize({ width: 320, height: 844 }); await capture(page, 'flex-preview-320', 'minimum width review', entries, page.locator('.fpp-flex-confirm'))
    await page.getByRole('button', { name: 'Confirmar treino', exact: true }).click()
    await page.setViewportSize({ width: 390, height: 844 }); await page.locator('.set-start-action').click()
    await page.getByRole('button', { name: 'Concluir série 1', exact: true }).click()
    await capture(page, 'rest-timer', 'live rest timer', entries, page.locator('#timer'))
    const deadline = (await saved()).deviceTimer.endsAt
    await page.getByRole('button', { name: 'Aumentar 15s', exact: true }).click()
    await expect.poll(async () => (await saved()).deviceTimer.endsAt).toBe(deadline + 15000)
    await page.getByRole('button', { name: 'Diminuir 15s', exact: true }).click()
    await expect.poll(async () => (await saved()).deviceTimer.endsAt).toBe(deadline)
    await page.setViewportSize({ width: 320, height: 844 }); await capture(page, 'rest-timer-320', 'live timer after +15/-15', entries, page.locator('#timer'))
    await page.locator('#timer').getByRole('button', { name: 'Pular', exact: true }).click(); await expect(page.locator('#timer')).toHaveCount(0)
    await page.setViewportSize({ width: 390, height: 844 }); await page.locator('.workout-session-footer').getByRole('button', { name: /Terminar/ }).click()
    await capture(page, 'finish-early-confirmation', 'unfinished series confirmation', entries, page.getByRole('dialog').last())
    await page.getByRole('dialog').last().getByRole('button', { name: 'Terminar treino', exact: true }).click()
    await page.setViewportSize({ width: 320, height: 844 }); await capture(page, 'finish-note-320', 'optional workout note', entries, page.locator('.workout-finish-note'))
    await page.locator('.workout-finish-note').getByRole('button', { name: 'Terminar treino', exact: true }).click()
    await page.setViewportSize({ width: 390, height: 844 }); await capture(page, 'finish-summary', 'real completed workout summary', entries, page.locator('.finish-summary'))
    await page.setViewportSize({ width: 320, height: 844 }); await capture(page, 'finish-summary-320', 'completed workout summary', entries, page.locator('.finish-summary'))
    await page.locator('.finish-summary').getByRole('button', { name: 'Início', exact: true }).click()
    const workout = (await saved()).workouts.at(-1)
    await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/#/progress/history?workout=' + workout.id)
    await capture(page, 'finished-workout-detail', 'detail of actual completed fixture session', entries, page.getByRole('dialog').last())
    expect(errors).toEqual([])
  } finally { record('timer-flex-finish', entries, errors) }
})

test('active workout preparation duration and expanded sets at 390 and 320', async ({ page }) => {
  test.setTimeout(90000)
  const errors = await setup(page, { state: stateFixture() }), entries = []
  try {
    await page.goto('/#/workout')
    await page.getByRole('button', { name: /Começar Treino de teste/ }).click()
    await capture(page, 'workout-preparation', 'prepared session', entries, page.locator('.active-workout'))
    await page.locator('.active-workout').getByRole('button', { name: 'Começar treino', exact: true }).click()
    await page.setViewportSize({ width: 320, height: 844 })
    await capture(page, 'workout-duration-320', 'duration sheet', entries, page.getByRole('dialog').last())
    await page.getByRole('button', { name: 'Confirmar duração', exact: true }).click()
    const confirmWorkout = page.getByRole('button', { name: 'Confirmar treino', exact: true })
    if (await confirmWorkout.isVisible()) await confirmWorkout.click()
    await page.setViewportSize({ width: 390, height: 844 })
    await capture(page, 'workout-current-set', 'execution controls', entries, page.locator('.wp-current-controls'))
    await page.locator('.wp-series-details > summary').click()
    await page.setViewportSize({ width: 320, height: 844 })
    const controls = await page.locator('.wp-series-details .stp button').evaluateAll(buttons => buttons.map(button => ({ width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height })))
    expect(controls.every(control => control.width >= 44 && control.height >= 44)).toBe(true)
    expect(await page.locator('.wp-series-details input').evaluateAll(fields => fields.every(field => parseFloat(getComputedStyle(field).fontSize) >= 16))).toBe(true)
    await capture(page, 'workout-all-sets-320', 'expanded set controls at minimum mobile width', entries, page.locator('.wp-series-details[open]'))
    await page.setViewportSize({ width: 390, height: 844 })
    await capture(page, 'workout-all-sets', 'expanded set table', entries, page.locator('.wp-series-details[open]'))
    await page.locator('.wp-queue-details > summary').click()
    await page.setViewportSize({ width: 320, height: 844 })
    expect(await page.locator('.workout-exercise-edit').evaluate(button => { const box=button.getBoundingClientRect();return box.width>=44&&box.height>=44 })).toBe(true)
    await capture(page, 'workout-queue-320', 'queue actions with 44px targets', entries, page.locator('.wp-queue-details[open]'))
    expect(errors).toEqual([])
  } finally { record('workout', entries, errors) }
})

test('personal cycles list detail editor block and review at 390', async ({ page }) => {
  test.setTimeout(180000)
  const state = richState(), plan = { routines: structuredClone(state.routines), week: { ...state.week } }
  state.trainingCycles = [{ id: 'review-cycle', versionId: 'version-1', name: 'Ciclo de força e adaptação', goal: 'Evoluir com constância', description: 'Fixture sintética de revisão visual', startDate: '2026-12-01', timeZone: 'America/Sao_Paulo', status: 'draft', confirmed: false, revision: 1, localOnly: true, authorId: 'visitor', pauses: [], reviews: [], blocks: [{ id: 'block-1', name: 'Adaptação e técnica', type: 'adaptation', weeks: 2, plan, progression: { mode: 'manual' } }, { id: 'block-2', name: 'Força e manutenção', type: 'strength', weeks: 6, plan, progression: { mode: 'manual' } }] }]
  const errors = await setup(page, { state }), entries = []
  try {
    for (const [name, query, selector] of [
      ['cycles-list','','.cycle-list'], ['cycle-detail','?cycle=review-cycle','.cycle-timeline'], ['cycle-review','?cycle=review-cycle&view=review','.period-metrics'],
      ['cycle-editor-info','?cycle=review-cycle&view=edit&step=info','.period-steps'], ['cycle-editor-blocks','?cycle=review-cycle&view=edit&step=blocks','.period-blocks'], ['cycle-editor-plans','?cycle=review-cycle&view=edit&step=plans','.period-blocks'], ['cycle-editor-review','?cycle=review-cycle&view=edit&step=review','.cycle-timeline'],
      ['cycle-block','?cycle=review-cycle&view=block&block=block-1','.period-week'], ['cycle-block-routine','?cycle=review-cycle&view=block&block=block-1&routine=e2e-routine','.routine-builder'],
    ]) {
      if (process.env.FPP_PERSONAL_REFRESH === '1' && !['cycles-list','cycle-editor-info','cycle-editor-blocks','cycle-block'].includes(name)) continue
      await page.goto('/#/plan/periodization' + query)
      if (name === 'cycles-list') await expect(page.getByRole('heading', { name: 'Rascunhos', exact: true })).toBeVisible()
      if (['cycle-editor-info','cycle-block'].includes(name)) expect(await page.locator('.period-panel.period-fields').evaluate(panel => parseFloat(getComputedStyle(panel).paddingLeft) >= 16)).toBe(true)
      await capture(page, name, 'local draft cycle with frozen plan copy', entries, page.locator(selector).first())
    }
    expect(errors).toEqual([])
  } finally { record('cycles', entries, errors) }
})

test('personal empty and unavailable states at 390', async ({ page }) => {
  test.setTimeout(180000)
  const state = stateFixture(); state.routines = []; state.week = {}
  const errors = await setup(page, { state }), entries = []
  try {
    for (const [name, route, selector, label] of [
      ['empty-plan','/plan','.plan-view','empty'], ['empty-progress','/progress','.stats-overview','empty'], ['empty-exercises','/progress/exercises','.stats-exercise-card','empty'], ['empty-muscles','/progress/muscles','.stats-balance-card','empty'], ['empty-activity','/progress/activity','.stats-activity-card','empty'], ['empty-weight','/progress/weight','.stats-weight-card','empty'],
      ['empty-weekly','/progress/weekly','.weekly-empty','empty'], ['empty-map','/progress/training-map','.tc-empty','empty'], ['empty-history','/progress/history','.history-view .empty','empty'], ['empty-body-compare','/progress/body?view=compare','.bp-empty.large','empty'], ['empty-workout','/workout','.workout-start-view','empty'], ['empty-cycles','/plan/periodization','.period-empty','empty'],
      ['unavailable-map','/progress/training-map?session=missing','.tc-empty','unavailable'], ['unavailable-history','/progress/history?workout=missing','.history-view [role=status]','unavailable'], ['unavailable-cycle','/plan/periodization?cycle=missing','.periodization-view [role=alert]','unavailable'],
    ]) { await page.goto('/#' + route); await capture(page, name, label, entries, page.locator(selector).first()) }
    await page.goto('/#/library'); await page.getByRole('searchbox').fill('no-exercise-matches-this-fixture')
    await capture(page, 'library-no-match', 'empty filtered results', entries, page.locator('.library-list .empty'))
    expect(errors).toEqual([])
  } finally { record('empty', entries, errors) }
})

test('private photo pair editor preview upload viewer and failure at 390', async ({ page }) => {
  test.setTimeout(180000)
  const photos = ['2026-10-20','2026-11-18'].map((date, index) => ({ id: `photo-${index}`, user_id: USER, photo_date: date, angle: 'front', storage_path: `${USER}/photo-${index}/original.jpg`, width: 582, height: 1280, auto_transform: null, manual_transform: null, deleting: false, upload_pending: false }))
  let fail = false
  const errors = await setup(page, { authenticated: true, state: richState(), rpc: { body_progress_photos: () => fail ? { __error: { status: 500, body: { message: 'Synthetic photo transport failure' } } } : photos } }), entries = []
  const image = readFileSync(resolve(process.cwd(), 'src/assets/progress-photo-demo/male-before.jpg'))
  await page.route('https://fitpp-test.supabase.co/storage/v1/**', async route => {
    if (route.request().method() === 'POST') return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ signedURL: '/object/sign/body-progress-photos/fixture?token=synthetic' }) })
    return route.fulfill({ contentType: 'image/jpeg', body: image })
  })
  try {
    await page.goto('/#/progress/photos'); await expect(page.locator('.bp-photo-loading')).toHaveCount(0)
    await capture(page, 'private-photos-editor', 'two owned synthetic photo records', entries, page.locator('.bp-photo-divider'))
    await page.locator('.bp-photo-history-disclosure > summary').click()
    await capture(page, 'private-photos-history', 'two photo records', entries, page.locator('.bp-photo-record').first())
    await page.locator('.bp-photo-thumb-button').first().click()
    await capture(page, 'private-photo-viewer', 'photo dialog', entries, page.locator('.dialog-layer')); await page.getByRole('button', { name: 'Fechar', exact: true }).last().click()
    await page.getByRole('button', { name: 'Adicionar foto', exact: true }).click()
    await capture(page, 'private-photo-upload', 'empty upload form', entries, page.locator('.bp-photo-upload'))
    await page.locator('.bp-photo-upload').getByRole('button', { name: 'Cancelar', exact: true }).click()
    await page.locator('.bp-photo-comparison > details').last().locator('summary').click()
    await page.getByRole('button', { name: 'Ajustar antes', exact: true }).click()
    await capture(page, 'private-photo-alignment', 'alignment draft', entries, page.locator('.bp-photo-adjust'))
    await page.goto('/#/progress/photos?view=compare')
    await capture(page, 'private-photos-preview', 'private comparison preview', entries, page.locator('.bp-photo-divider'))
    fail = true; await page.goto('/#/progress/photos'); await page.reload()
    await capture(page, 'private-photos-error', 'transport error', entries, page.locator('.bp-photo-section .fpp-action-feedback[data-state="error"]'))
    expect(errors).toEqual([])
  } finally { record('photos', entries, errors) }
})
