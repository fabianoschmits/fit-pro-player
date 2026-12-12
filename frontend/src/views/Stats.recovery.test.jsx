import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Window } from 'happy-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MUSCLES, levelsOf } from '../lib/muscles.js'
import { FATIGUE_STATES, STRENGTH_FLOOR } from '../lib/recovery.js'
import { fatigueStateOf } from '../lib/recovery-view.js'
import { t } from '../lib/i18n.js'
import { fmtNum } from '../lib/format.js'
import Stats from '../components/progress/ProgressSections.jsx'

const DAY = 86400000
const HOUR = 3600000
const BASE_NOW = Date.UTC(2026, 0, 22, 12)

const mocks = vi.hoisted(() => {
  return {
    maps: [],
    charts: [],
    mapMounts: 0,
    navigate: vi.fn(),
    S: {
      unit: 'kg', body: 'male', effort: 'rir', targetW: null,
      bodyweight: [], routines: [], workouts: [],
      simpleMode: false,
    },
  }
})

vi.mock('../store/useStore.js', () => ({
  useStore: selector => selector({ S: mocks.S }),
}))
vi.mock('react-router-dom', () => ({ useNavigate: () => mocks.navigate, useSearchParams: () => [new URLSearchParams(), vi.fn()], Link: ({ children, to, state: _state, ...props }) => React.createElement('a', { ...props, href: to }, children) }))
vi.mock('../sheets.jsx', () => ({
  bwSheet: () => {}, goalSheet: () => {}, calendarSheet: () => {}, workoutDetailSheet: () => {},
  WorkoutRow: () => React.createElement('div'), bwDeltaColor: () => 'inherit',
}))
vi.mock('../components/LineChart.jsx', () => ({ default: props => { mocks.charts.push(props); return React.createElement('div') } }))
vi.mock('../components/Heatmap.jsx', () => ({ default: () => React.createElement('div') }))
vi.mock('../components/ProgressPhotoGallery.jsx', () => ({ default: ({ mode }) => React.createElement('div', { 'data-photo-mode': mode }) }))
vi.mock('../components/Icon.jsx', () => ({ default: props => React.createElement('span', props) }))
vi.mock('../components/BodyMap.jsx', () => ({
  default: function MockBodyMap(props) {
    mocks.maps.push(props)
    React.useEffect(() => {
      mocks.mapMounts += 1
      return () => {}
    }, [])
    return React.createElement(
      'div',
      { 'data-body-map': true, 'data-selected-muscle': props.selected || '' },
      React.createElement('button', {
        'data-muscle': 'chest',
        onClick: () => props.onMuscle?.('chest'),
      }, 'Chest'),
    )
  },
  BodyMapLegend: () => React.createElement('div', { 'data-balance-legend': true }),
}))

let dom
let root
let container

function iso(timestamp) {
  return new Date(timestamp).toISOString().slice(0, 10)
}

function set(done, extra = {}) {
  return { done, w: 80, r: 8, unit: 'kg', ...extra }
}

function workout(id, start, entries) {
  return { id, d: iso(start), start, unit: 'kg', entries }
}

function entry(id, sets) {
  return { id, sets }
}

function lifecycleWorkouts(now = BASE_NOW) {
  // The old one-set session lowers the causal reference seen by the six-set session. Position
  // that newer stimulus 30 seconds before its .5 crossing so the real interval update flips it.
  const weightedSet = 640 * (30 / 38) ** 1.5
  const referenceAfterOldSession = 2000 + (weightedSet - 2000) / 3
  const fatigueEdge = now - (
    36 * Math.log2((6 * weightedSet / referenceAfterOldSession) / Math.LN2) * HOUR - 30000
  )
  const balanceEdge = now - (30 * DAY - 30000)
  const strengthEdge = now - (14 * DAY - 30000)
  return [
    workout('fatigue-edge', fatigueEdge, [entry('1254', Array.from({ length: 6 }, () => set(true, { rir: 0 })))]),
    workout('balance-edge', balanceEdge, [entry('1254', [set(true, { rir: 2 })])]),
    workout('strength-edge', strengthEdge, [entry('1001', [set(true, { rir: 2 })])]),
    workout('abs-completed', now - 20 * DAY, [entry('1002', [set(true, { rir: 2 })])]),
    workout('abs-undone', now - DAY, [entry('1002', [set(false, { rir: 0 })])]),
  ]
}

function allFatiguedWorkout(now = BASE_NOW) {
  const ids = [
    '1018', '1012', '1167', '1013', '3011', '1413', '1399', '1016', '1005',
    '1010', '1003', '1001', '1511', '1494', '1002', '1000', '1396',
  ]
  return workout(
    'all-fatigued',
    now,
    ids.map(id => entry(id, Array.from({ length: 12 }, () => set(true)))),
  )
}

function allSubfullWorkout(now = BASE_NOW) {
  return workout('all-subfull', now - 15 * DAY, [entry('1254', [set(true)])])
}

function resetFixture(workouts = lifecycleWorkouts()) {
  mocks.S.displayUnit = 'kg'
  mocks.S.bodyweight = []
  mocks.S.workouts = workouts
  mocks.maps.length = 0
  mocks.mapMounts = 0
  mocks.navigate.mockReset()
}

function installDom() {
  dom = new Window({ url: 'http://localhost/' })
  globalThis.window = dom
  globalThis.document = dom.document
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.navigator })
  for (const key of ['HTMLElement', 'HTMLIFrameElement', 'Node', 'Element', 'Event', 'MouseEvent']) {
    globalThis[key] = dom[key]
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
}

async function mountStats(section = 'muscles') {
  installDom()
  await act(async () => { root.render(React.createElement(Stats, { section })) })
  const bodyTab = [...container.querySelectorAll('button')].find(b => b.textContent.trim() === t('Body'))
  if (bodyTab) await click(bodyTab)
}

async function unmountStats() {
  if (!root) return
  await act(async () => { root.unmount() })
  root = null
  container = null
  dom.close()
  dom = null
}

function muscleCard() {
  return [...container.querySelectorAll('.card')].find(card =>
    [...card.querySelectorAll('.seg button')].some(button =>
      [t('Muscle balance'), t('Fatigue'), t('Strength')].includes(button.textContent.trim())))
}

function buttonWithText(scope, text) {
  return [...scope.querySelectorAll('button')].find(button => button.textContent.trim() === text)
}

function viewButton(text) {
  return buttonWithText(muscleCard(), text)
}

function balanceRangeButton(text) {
  return buttonWithText(muscleCard().querySelectorAll('.seg')[1], text)
}

async function click(button) {
  expect(button, `expected a button named ${button?.textContent || 'unknown'}`).toBeTruthy()
  await act(async () => { button.dispatchEvent(new dom.MouseEvent('click', { bubbles: true })) })
}

async function tick(milliseconds) {
  await act(async () => { await vi.advanceTimersByTimeAsync(milliseconds) })
}

const lastMap = () => mocks.maps.at(-1)
const expectPressed = button => expect(button?.getAttribute('aria-pressed')).toBe('true')

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(BASE_NOW)
  resetFixture()
})

afterEach(async () => {
  await unmountStats()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Stats muscle recovery view runtime', () => {
  it('keeps body measurements accessible from the overview', async () => {
    await mountStats('overview')
    await click([...container.querySelectorAll('button')].find(button => button.textContent === t('Body measurements')))
    expect(mocks.navigate).toHaveBeenCalledWith('/progress/body')
  })

  it('links to private photographs without duplicating the gallery in analytics', async () => {
    await mountStats('overview')
    expect(container.querySelector('.stats-photo-progress')).toBeNull()
    await click([...container.querySelectorAll('button')].find(button => button.textContent === t('Progress photos')))
    expect(mocks.navigate).toHaveBeenCalledWith('/progress/photos')
  })

  it('dispatches real clicks through Balance, Fatigue, and Strength and preserves selection', async () => {
    await mountStats()
    expectPressed(viewButton(t('Muscle balance')))
    expectPressed(balanceRangeButton(t('Week')))

    await click(balanceRangeButton('30d'))
    await click(buttonWithText(muscleCard(), t('All')))
    await click(muscleCard().querySelector('[data-muscle="chest"]'))
    expect(buttonWithText(muscleCard(), t('Hard'))).toBeTruthy()

    await click(viewButton(t('Fatigue')))
    expectPressed(viewButton(t('Fatigue')))
    expect(lastMap().thresholds).toBeTruthy()
    expect(container.textContent).toContain(t('Fatigue shows how recently each muscle was trained. High means rest.'))
    expect(container.querySelector('[data-selected-muscle="chest"]')).toBeTruthy()

    await click(viewButton(t('Strength')))
    expectPressed(viewButton(t('Strength')))
    expect(lastMap().thresholds.at(-1)).toEqual({ at: 1, level: 4 })
    expect(container.textContent).toContain(t('Strength shows retained muscle strength. Train again to reset it.'))

    await click(viewButton(t('Muscle balance')))
    expectPressed(balanceRangeButton('30d'))
    expect(buttonWithText(muscleCard(), t('Hard'))).toBeTruthy()
    expect(lastMap().selected).toBe('chest')
    expect(lastMap().load.chest).toBe(7)
  })

  it('updates the rendered Fatigue map and Balance window on the real 60-second interval', async () => {
    await mountStats()
    await click(balanceRangeButton('30d'))
    await click(viewButton(t('Fatigue')))
    await click(muscleCard().querySelector('[data-muscle="chest"]'))

    const mountsBeforeTick = mocks.mapMounts
    const beforeTick = lastMap().load.chest
    expect(fatigueStateOf(beforeTick)).toBe(FATIGUE_STATES.FATIGUED)
    expect(container.textContent).toContain(t('Fatigued'))

    await tick(60000)

    const afterTick = lastMap().load.chest
    expect(mocks.mapMounts).toBe(mountsBeforeTick)
    expect(afterTick).toBeLessThan(beforeTick)
    expect(fatigueStateOf(afterTick)).toBe(FATIGUE_STATES.RECOVERING)
    expect(container.textContent).toContain(t('Recovering'))

    await click(viewButton(t('Strength')))
    expect(lastMap().load.quadriceps).toBeLessThan(1)
    await click(viewButton(t('Muscle balance')))
    expect(lastMap().load.chest).toBe(6)
  })

  it('keeps canonical bodyweight in kg when the profile displays pounds', async () => {
    const bodyweightWorkout = workout('bodyweight', BASE_NOW, [
      entry('0001', [{ done: true, w: 0, r: 10 }]),
    ])
    resetFixture([bodyweightWorkout])
    mocks.S.displayUnit = 'lb'
    mocks.S.bodyweight = [{ d: '2026-01-20', w: 82 }, { d: '2026-01-22', w: 100 }]

    await mountStats()
    await click(viewButton(t('Fatigue')))

    // Display preference cannot alter the canonical 100 kg used by recovery calculations.
    expect(lastMap().load.abs).toBeCloseTo(1 - Math.exp(-0.5), 6)
    expect(lastMap().thresholds).toBeTruthy()
  })

  it('renders fixed absolute bands through the actual Fatigue and Strength views', async () => {
    resetFixture([allFatiguedWorkout()])
    await mountStats()
    await click(viewButton(t('Fatigue')))
    const fatigueMap = lastMap()
    expect(Object.keys(fatigueMap.load)).toEqual(MUSCLES)
    expect(Object.values(fatigueMap.load).every(value => value > 0.5)).toBe(true)
    expect(Object.values(levelsOf(fatigueMap.load, fatigueMap.thresholds)).every(level => level === 4)).toBe(true)

    await unmountStats()
    resetFixture([allSubfullWorkout()])
    await mountStats()
    await click(viewButton(t('Strength')))
    const strengthMap = lastMap()
    expect(Object.values(strengthMap.load).every(value => value < 1)).toBe(true)
    expect(Math.min(...Object.values(strengthMap.load))).toBe(STRENGTH_FLOOR)
    expect(strengthMap.thresholds.at(-1)).toEqual({ at: 1, level: 4 })
  })

  it('formats fractional effective sets without exposing floating-point precision', async () => {
    const secondarySets = entry('custom-secondary', [set(true), set(true), set(true)])
    secondarySets.exercise = {
      n: 'Secondary chest exercise',
      muscleWeights: { chest: 0.4 },
    }
    resetFixture([workout('fractional-volume', BASE_NOW - 20 * DAY, [secondarySets])])

    await mountStats()
    await click(viewButton(t('Strength')))

    expect(container.textContent).toContain(t('{0} sets', fmtNum(1.2)))
    expect(container.textContent).not.toMatch(/1[.,]2000000000000002/)
  })
})

it('plots legacy exercise records with a calendar date but no session start', async () => {
  const legacy = workout('legacy', BASE_NOW, [entry('0025', [set(true)])])
  delete legacy.start
  resetFixture([legacy]); mocks.charts.length = 0
  await mountStats('exercises')
  const points = mocks.charts.flatMap(chart => chart.points || [])
  expect(points.length).toBeGreaterThan(0)
  expect(points.every(point => Number.isFinite(point.t))).toBe(true)
})

it.each([['cardio', 12, 'km/h'], ['time', 45, 's'], ['reps', 44.092452, 'lb']])('keeps %s chart values in their actual unit when mass is displayed in pounds', async (mode, expected, unit) => {
  resetFixture([workout('metric-unit', BASE_NOW, [{ id: '0025', target: { mode }, sets: [{ done: true, mode, w: 20, r: 8, sec: 45, speed: 12 }] }])])
  mocks.S.displayUnit = 'lb'; mocks.charts.length = 0
  const original = structuredClone(mocks.S.workouts)
  await mountStats('exercises')
  const chart = mocks.charts.at(-1)
  expect(chart.unit).toBe(unit)
  expect(chart.points[0].y).toBeCloseTo(expected, 6)
  expect(mocks.S.workouts).toEqual(original)
})
