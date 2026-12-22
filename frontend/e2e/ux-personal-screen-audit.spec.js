import { test, expect } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { seed, stateFixture } from './fixtures.test.js'
import { weeklyState, WEEKLY_NOW } from './weekly-fixtures.js'

const output = resolve(process.cwd(), process.env.FPP_UX_PERSONAL_OUTPUT || '../output/ux-management-2026-12-20/personal-audit')
let disclosureRun = 0
const onlyNames = process.env.FPP_UX_PERSONAL_ONLY?.split(',')
const selected = ([name]) => !onlyNames || onlyNames.includes(name)
const routes = [
  ['home', '/home', '.home-view'],
  ['plan', '/plan', '.plan-view'],
  ['routine', '/plan/r/e2e-routine', '.routine-builder'],
  ['library', '/library', '.library-list'],
  ['workout', '/workout', '.workout-start-view'],
  ['progress', '/progress', '.stats-overview'],
  ['exercise-progress', '/progress/exercises', '.stats-exercise-card'],
  ['muscle-progress', '/progress/muscles', '.stats-balance-card'],
  ['activity-progress', '/progress/activity', '.stats-activity-card'],
  ['weight-progress', '/progress/weight', '.stats-weight-card'],
  ['weekly', '/progress/weekly', '.weekly-metrics'],
  ['training-map', '/progress/training-map?session=A', '.tc-map-workspace'],
  ['history', '/progress/history', '.history-list'],
  ['body-checkin', '/progress/body', '.bp-week-card'],
  ['body-history', '/progress/body?view=history', '.bp-evolution-layout'],
  ['body-compare', '/progress/body?view=compare', '.bp-compare-layout'],
  ['photos-edit', '/progress/photos', '.bp-photo-stage'],
  ['photos-compare', '/progress/photos?view=compare', '.bp-photo-stage'],
  ['cycles', '/plan/periodization', '.cycle-list'],
]

function richState() {
  const state = weeklyState()
  state.bodyweight = [{ d: '2026-10-20', w: 78 }, { d: '2026-11-09', w: 77 }, { d: '2026-11-18', w: 76 }]
  state.targetW = 73
  state.bodyMeasurements = [
    { date: '2026-10-20', values: { chest: 100, waist: 84, abdomen: 88 } },
    { date: '2026-11-09', values: { chest: 102, waist: 83, abdomen: 87 } },
    { date: '2026-11-18', values: { chest: 103, waist: 82, abdomen: 86 } },
  ]
  state.bodyMeasurementGoals = { waist: 80 }
  state.trainingCheckIns = { A: { version: 1, status: 'answered', reasons: ['fatigue'], note: 'Resposta sintética para revisão visual.' } }
  const plan = { routines: structuredClone(state.routines), week: { ...state.week } }
  state.trainingCycles = [{
    id: 'audit-cycle', versionId: 'audit-cycle-version', name: 'Ciclo de força e adaptação',
    goal: 'Evoluir com constância', description: 'Dados sintéticos para auditoria visual.',
    startDate: '2026-12-01', timeZone: 'America/Sao_Paulo', status: 'draft', confirmed: false,
    revision: 1, localOnly: true, authorId: 'visitor', pauses: [], reviews: [],
    blocks: [
      { id: 'block-1', name: 'Adaptação e técnica', type: 'adaptation', weeks: 2, plan, progression: { mode: 'manual' } },
      { id: 'block-2', name: 'Força e manutenção', type: 'strength', weeks: 6, plan, progression: { mode: 'manual' } },
    ],
  }]
  return state
}

async function setup(page, width, state) {
  mkdirSync(output, { recursive: true })
  await page.setViewportSize({ width, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.setFixedTime(WEEKLY_NOW)
  await seed(page, { state })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  return { width, entries: [], findings: [], errors }
}

async function capture(page, audit, name, state = 'normal') {
  if (name === 'cycle-detail') await expect(page.getByText('Archive', { exact: true })).toHaveCount(0)
  const clippedValues = await page.locator('.cfgrow .num').evaluateAll(inputs => inputs.flatMap(input => {
    if (!input.value || input.getBoundingClientRect().width === 0) return []
    const style = getComputedStyle(input), context = document.createElement('canvas').getContext('2d')
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const requiredWidth = context.measureText(input.value).width
    const availableWidth = input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    return requiredWidth > availableWidth + 1 ? [{ value: input.value, requiredWidth, availableWidth }] : []
  }))
  for (const value of clippedValues) audit.findings.push({ name, type: 'clipped-numeric-value', ...value })
  const geometry = await page.evaluate(() => ({
    viewport: innerWidth,
    width: document.documentElement.scrollWidth,
    offenders: [...document.querySelectorAll('main *, .view *, [role="dialog"] *')].filter(element => {
      const box = element.getBoundingClientRect(), style = getComputedStyle(element)
      return box.width > 0 && style.position !== 'fixed' && (box.left < -1 || box.right > innerWidth + 1)
        && !element.closest('.corner-nav, .management-nav, .tc-table-scroll, .table-scroll')
    }).slice(0, 10).map(element => ({ tag: element.tagName, className: element.getAttribute('class'), text: element.textContent.trim().slice(0, 80) })),
  }))
  if (geometry.width > geometry.viewport + 1) audit.findings.push({ name, type: 'horizontal-overflow', ...geometry })
  const emptyText = await page.evaluate(() => {
    const selectors = '.empty, .weekly-empty, .tc-empty, .period-empty, .bp-empty, [data-empty="true"]'
    const leaves = [...new Set([...document.querySelectorAll(selectors)].flatMap(element => [element, ...element.querySelectorAll('*')]))]
      .filter(element => element.children.length === 0 && element.textContent.trim() && element.getBoundingClientRect().width > 0)
    const canvas = document.createElement('canvas'); canvas.width = 1; canvas.height = 1
    const context = canvas.getContext('2d')
    const luminance = rgb => rgb.map(channel => { const value = channel / 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4 }).reduce((sum, channel, index) => sum + channel * [.2126, .7152, .0722][index], 0)
    return leaves.map(element => {
      context.fillStyle = '#000'; context.fillRect(0, 0, 1, 1)
      const ancestors = []; for (let current = element; current; current = current.parentElement) ancestors.unshift(current)
      for (const ancestor of ancestors) { context.fillStyle = getComputedStyle(ancestor).backgroundColor; context.fillRect(0, 0, 1, 1) }
      const background = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
      context.fillStyle = getComputedStyle(element).color; context.fillRect(0, 0, 1, 1)
      const foreground = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
      const levels = [luminance(background), luminance(foreground)].sort((a, b) => b - a)
      return { text: element.textContent.trim().slice(0, 120), color: getComputedStyle(element).color, fontSize: getComputedStyle(element).fontSize, contrast: Math.round((levels[0] + .05) / (levels[1] + .05) * 100) / 100 }
    })
  })
  for (const value of emptyText) if (value.contrast < 3) audit.findings.push({ name, type: 'low-empty-text-contrast', ...value })
  const file = `${audit.width}-${name}-${state}.png`
  await page.screenshot({ path: resolve(output, file), fullPage: true, animations: 'disabled' })
  audit.entries.push({ name, state, route: new URL(page.url()).hash, width: audit.width, file, geometry, emptyText })
}

async function expandSafe(page, audit = null, name = 'screen') {
  const expanded = [], skipped = [], visited = new Set()
  const run = ++disclosureRun
  let sequence = 0
  for (let round = 0; round < 5; round++) {
    const controls = page.locator('details:not([open]) > summary, button[aria-expanded="false"]')
    const count = await controls.count()
    let changed = false
    for (let index = 0; index < count; index++) {
      const control = controls.nth(index)
      if (!await control.count()) continue
      const info = await control.evaluate((element, id) => {
        element.dataset.personalAuditControl ||= id
        return {
          id: element.dataset.personalAuditControl,
          label: (element.getAttribute('aria-label') || element.textContent).trim().replace(/\s+/g, ' ').slice(0, 100),
          excluded: Boolean(element.closest('nav, #tabbar, .app-header, .corner-nav, .bp-header')),
        }
      }, `audit-control-${run}-${sequence++}`)
      if (visited.has(info.id)) continue
      if (!await control.isVisible()) continue
      visited.add(info.id)
      if (info.excluded || /excluir|remover|salvar|enviar|confirmar|terminar|apagar|desvincular/i.test(info.label)) {
        skipped.push(info.label)
        continue
      }
      const target = page.locator(`[data-personal-audit-control="${info.id}"]`)
      const before = page.url(), dialogs = await page.getByRole('dialog').count()
      try {
        await target.click({ timeout: 3000 })
        await expect.poll(async () => await page.getByRole('dialog').count() > dialogs || !await target.count() || await target.evaluate(element => element.tagName === 'SUMMARY' ? element.parentElement.open : element.getAttribute('aria-expanded') !== 'false'), { timeout: 3000 }).toBe(true)
        if (page.url() !== before) { skipped.push(`${info.label}: navigation`); await page.goto(before); continue }
        expanded.push(info.label)
        changed = true
        if (await page.getByRole('dialog').count() > dialogs) {
          if (audit) await capture(page, audit, name, `disclosure-dialog-${expanded.length}`)
          await page.keyboard.press('Escape')
        } else if (audit) await capture(page, audit, name, `expanded-${expanded.length}`)
      } catch (error) { skipped.push(`${info.label}: ${error.message.split('\n')[0]}`) }
    }
    if (!changed) break
  }
  return { expanded, skipped }
}

function finish(audit, group) {
  writeFileSync(resolve(output, `manifest-${group}-${audit.width}.json`), JSON.stringify({
    source: 'Fresh browser captures of the actual application using synthetic weekly fixtures',
    capturedAt: new Date().toISOString(), ...audit,
  }, null, 2))
  expect(audit.errors, `${group} page errors`).toEqual([])
  expect(audit.findings, `${group} layout findings`).toEqual([])
}

async function visit(page, audit, name, route, selector, { expand = true } = {}) {
  await page.goto('/#' + route)
  try { await expect(page.locator(selector).first()).toBeVisible({ timeout: 15000 }) }
  catch (error) { audit.findings.push({ name, type: 'screen-not-ready', detail: error.message.split('\n')[0] }) }
  if (['progress', 'empty-progress'].includes(name)) {
    await expect(page.getByText('Body measurements', { exact: true })).toHaveCount(0)
    await expect(page.getByText('Progress photos', { exact: true })).toHaveCount(0)
  }
  await capture(page, audit, name)
  if (expand) {
    const initialIndex = audit.entries.length - 1
    const controls = await expandSafe(page, audit, name)
    audit.entries[initialIndex].disclosures = controls
  }
}

for (const width of [390, 1440]) test(`fresh personal routes and safe expanded states at ${width}px`, async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'Explicit viewport matrix')
  test.setTimeout(300000)
  const audit = await setup(page, width, richState())
  try { for (const [name, route, selector] of routes.filter(selected)) await visit(page, audit, name, route, selector) }
  finally { finish(audit, onlyNames ? 'routes-recheck' : 'routes') }
})

for (const width of [390, 1440]) test(`fresh personal cycle editors and review at ${width}px`, async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'Explicit viewport matrix')
  test.setTimeout(240000)
  const audit = await setup(page, width, richState())
  try {
    for (const [name, query, selector] of [
      ['cycle-detail', '?cycle=audit-cycle', '.cycle-timeline'],
      ['cycle-review', '?cycle=audit-cycle&view=review', '.period-metrics'],
      ['cycle-info', '?cycle=audit-cycle&view=edit&step=info', '.period-steps'],
      ['cycle-blocks', '?cycle=audit-cycle&view=edit&step=blocks', '.period-blocks'],
      ['cycle-plans', '?cycle=audit-cycle&view=edit&step=plans', '.period-blocks'],
      ['cycle-confirmation', '?cycle=audit-cycle&view=edit&step=review', '.cycle-timeline'],
      ['cycle-block', '?cycle=audit-cycle&view=block&block=block-1', '.period-week'],
      ['cycle-routine', '?cycle=audit-cycle&view=block&block=block-1&routine=e2e-routine', '.routine-builder'],
    ].filter(selected)) await visit(page, audit, name, '/plan/periodization' + query, selector)
  } finally { finish(audit, onlyNames ? 'cycles-recheck' : 'cycles') }
})

for (const width of [390, 1440]) test(`fresh personal empty and unavailable states at ${width}px`, async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'Explicit viewport matrix')
  test.setTimeout(240000)
  const state = stateFixture()
  state.routines = []; state.week = {}
  const audit = await setup(page, width, state)
  try {
    for (const [name, route, selector] of [
      ['empty-plan', '/plan', '.plan-view'], ['empty-progress', '/progress', '.stats-overview'],
      ['empty-exercises', '/progress/exercises', '.stats-exercise-card'], ['empty-muscles', '/progress/muscles', '.stats-balance-card'],
      ['empty-activity', '/progress/activity', '.stats-activity-card'], ['empty-weight', '/progress/weight', '.stats-weight-card'],
      ['empty-weekly', '/progress/weekly', '.weekly-empty'], ['empty-map', '/progress/training-map', '.tc-empty'],
      ['empty-history', '/progress/history', '.history-view .empty'], ['empty-body-compare', '/progress/body?view=compare', '.bp-empty.large'],
      ['empty-workout', '/workout', '.workout-start-view'], ['empty-cycles', '/plan/periodization', '.period-empty'],
      ['unavailable-map', '/progress/training-map?session=missing', '.tc-empty'],
      ['unavailable-history', '/progress/history?workout=missing', '.history-view [role=status]'],
      ['unavailable-cycle', '/plan/periodization?cycle=missing', '.periodization-view [role=alert]'],
    ].filter(selected)) await visit(page, audit, name, route, selector, { expand: false })
    await page.goto('/#/library')
    await page.getByRole('searchbox').fill('no-exercise-matches-this-fixture')
    await expect(page.locator('.library-list .empty')).toBeVisible()
    await capture(page, audit, 'library-no-match', 'empty')
  } finally { finish(audit, onlyNames ? 'empty-recheck' : 'empty') }
})

test('fresh dense personal sheets and workout expansions at 320px', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'Explicit viewport matrix')
  test.setTimeout(240000)
  const state = richState()
  state.workouts.find(workout => workout.id === 'B').d = '2026-11-17'
  const audit = await setup(page, 320, state)
  const close = async () => {
    for (let count = 0; count < 5 && await page.getByRole('dialog').count(); count++) await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  try {
    await page.goto('/#/plan'); await page.locator('.plan-week-grid .plan-day').first().click()
    await expect(page.getByRole('dialog').last()).toBeVisible(); await capture(page, audit, 'day-assign', 'sheet'); await close()
    await page.goto('/#/home'); await page.locator('.wday').first().click()
    await expect(page.getByRole('dialog').last()).toBeVisible(); await capture(page, audit, 'day-override', 'sheet'); await close()
    await page.locator('.home-week-block button').filter({ has: page.locator('.icn') }).last().click()
    await expect(page.getByRole('dialog').last()).toBeVisible(); await capture(page, audit, 'calendar', 'sheet'); await close()
    await page.goto('/#/library'); await page.locator('.library-list .picker-item-main').first().click()
    await expect(page.locator('.ex-detail')).toBeVisible(); await capture(page, audit, 'exercise-detail', 'sheet'); await close()
    await page.locator('.library-list .picker-item > .btn').first().click()
    await expect(page.getByRole('dialog').last()).toBeVisible(); await capture(page, audit, 'exercise-destination', 'sheet')
    await page.getByRole('dialog').last().locator('.list .item').first().click()
    await capture(page, audit, 'exercise-config', 'sheet')
    await page.getByRole('dialog').last().locator('.seg-range').getByRole('button', { name: 'Tempo', exact: true }).click()
    await expect(page.getByRole('dialog').last().locator('.cfgrow .num')).toHaveCount(3)
    await page.getByRole('dialog').last().locator('.cfgrow .num').nth(1).fill('125')
    await page.getByRole('dialog').last().locator('.cfgrow .num').nth(1).blur()
    await capture(page, audit, 'exercise-config-time', 'sheet'); await close()
    await page.goto('/#/library'); await page.locator('.library-view').getByRole('button', { name: 'Cardio', exact: true }).click()
    await page.locator('.library-list .picker-item > .btn').first().click()
    await page.getByRole('dialog').last().locator('.list .item').first().click()
    await expect(page.getByRole('dialog').last().locator('.cfgrow .num')).toHaveCount(3)
    await page.getByRole('dialog').last().locator('.cfgrow .num').last().fill('12.5')
    await page.getByRole('dialog').last().locator('.cfgrow .num').last().blur()
    await capture(page, audit, 'exercise-config-cardio', 'sheet'); await close()
    await page.goto('/#/plan/r/e2e-routine'); await page.getByRole('button', { name: 'Adicionar exercício', exact: true }).click()
    await expect(page.locator('.exercise-picker-list')).toBeVisible(); await capture(page, audit, 'exercise-picker', 'sheet'); await close()
    await page.goto('/#/progress/history?workout=A')
    await expect(page.getByRole('dialog').last()).toBeVisible(); await expandSafe(page); await capture(page, audit, 'history-workout', 'expanded-sheet'); await close()
    await page.goto('/#/progress/body?view=history')
    await page.getByRole('button', { name: /^Circunferência do tórax:/ }).first().click()
    await page.locator('.bp-timeline-row button[aria-label^="Corrigir"]').first().click()
    await expect(page.getByRole('dialog').last()).toBeVisible(); await capture(page, audit, 'measurement-correction', 'sheet'); await close()
    await page.goto('/#/progress/training-map?session=A')
    await page.locator('[data-training-checkin-summary]').getByRole('button', { name: 'Mais', exact: true }).click()
    await page.getByRole('dialog').last().getByRole('button', { name: 'Editar resposta', exact: true }).click()
    await expect(page.locator('[data-training-checkin]')).toBeVisible(); await capture(page, audit, 'training-checkin', 'sheet'); await close()
  } finally { finish(audit, 'dense') }
})

test('fresh workout player controls and expanded sets at 320px', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'Explicit viewport matrix')
  test.setTimeout(90000)
  const audit = await setup(page, 320, stateFixture())
  try {
    await page.goto('/#/workout'); await page.getByRole('button', { name: /Começar Treino de teste/ }).click()
    await expect(page.locator('.active-workout')).toBeVisible(); await capture(page, audit, 'workout-preparation')
    await page.locator('.active-workout').getByRole('button', { name: 'Começar treino', exact: true }).click()
    await expect(page.getByRole('dialog').last()).toBeVisible(); await capture(page, audit, 'workout-duration', 'sheet')
    await page.getByRole('button', { name: 'Confirmar duração', exact: true }).click()
    const confirmWorkout = page.getByRole('button', { name: 'Confirmar treino', exact: true })
    if (await confirmWorkout.isVisible()) await confirmWorkout.click()
    await expect(page.locator('.wp-current-controls')).toBeVisible(); await capture(page, audit, 'workout-current-set')
    await page.locator('.wp-series-details > summary').click(); await capture(page, audit, 'workout-all-sets', 'expanded')
    await page.locator('.wp-queue-details > summary').click(); await capture(page, audit, 'workout-queue', 'expanded')
  } finally { finish(audit, 'player') }
})
