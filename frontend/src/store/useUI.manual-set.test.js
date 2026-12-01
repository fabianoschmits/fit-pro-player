// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEF, useStore } from './useStore.js'
import { useUI } from './useUI.js'

let disposeTimers
const flush = async () => { for (let i = 0; i < 24; i++) await Promise.resolve() }
const clone = value => JSON.parse(JSON.stringify(value))
const sessionId = 'manual-test:1000'
const runningSet = { sessionId, entryIdx: 0, setIdx: 0, exerciseId: 'bench' }

function workout() {
  const S = clone(DEF)
  S.sound = false
  S.active = {
    id: 'manual-test', start: 1000, cur: 0,
    entries: [
      { id: 'bench', target: { mode: 'reps' }, sets: [{ w: 60, r: 8, done: false }, { w: 60, r: 8, done: false }] },
      { id: 'row', target: { mode: 'reps' }, sets: [{ w: 40, r: 10, done: false }] },
    ],
  }
  useStore.setState({ S, user: null })
}

beforeEach(async () => {
  vi.useFakeTimers()
  localStorage.clear()
  useUI.getState().stopRest(false)
  await useUI.getState().stopWork()
  useUI.setState({ manualSet: null, sheets: [], toastMsg: '' })
  workout()
  disposeTimers = useUI.getState().connectTimers(); await flush()
})

afterEach(async () => {
  disposeTimers?.()
  useUI.getState().stopRest(false)
  await useUI.getState().stopWork()
  useUI.setState({ manualSet: null })
  vi.clearAllTimers()
  vi.useRealTimers()
})

describe('manual set execution state', async () => {
  it('stopping a timed set records elapsed time and ends work before its completion callback', async () => {
    let phaseAtCompletion
    const onDone = vi.fn(() => { phaseAtCompletion = useUI.getState().work.phase })
    await useUI.getState().startWork(45, 'Hold', onDone, { entryIdx: 0, setIdx: 0 })
    await vi.advanceTimersByTimeAsync(12_000)
    useUI.getState().finishWorkEarly(); await flush()
    expect(onDone).toHaveBeenCalledWith(12)
    expect(phaseAtCompletion).toBe('done')
    expect(useUI.getState().work.phase).toBe('done')
    await vi.advanceTimersByTimeAsync(60_000)
    expect(onDone).toHaveBeenCalledTimes(1)
    // Simulate the process ending after the duration commit but before a row was logged.
    disposeTimers(); disposeTimers = useUI.getState().connectTimers(); await flush()
    expect(useUI.getState().work.phase).toBe('confirmation')
    const recovered = useUI.getState().work
    const release = useUI.getState().bindWorkCompletion(recovered.timerId, seconds => useStore.getState().update(state => {
      state.active.entries[0].sets[0].sec = seconds; state.active.entries[0].sets[0].done = true
    }))
    const unsubscribe = useUI.subscribe(state => { if (state.work?.phase === 'done') release() })
    useUI.getState().confirmRecoveredWork(12); await flush(); unsubscribe()
    expect(useStore.getState().S.active.entries[0].sets[0]).toMatchObject({ done: true, sec: 12 })
    expect(useStore.getState().S.active.durationMs).toBe(12000)
  })
  it('starts only the requested pending set without completing or persisting it', async () => {
    const before = clone(useStore.getState().S)

    expect(useUI.getState().startManualSet?.(sessionId, 1, 0)).toBe(true)

    expect(useUI.getState().manualSet).toMatchObject({ sessionId, entryIdx: 1, setIdx: 0, exerciseId: 'row' })
    expect(useUI.getState().manualSet.startedAt).toEqual(expect.any(Number))
    expect(useStore.getState().S).toEqual(before)
    expect(localStorage.getItem('gym_state_v1')).toBeNull()
    await vi.advanceTimersByTimeAsync(120_000)
    expect(useUI.getState().manualSet?.exerciseId).toBe('row')
    expect(useStore.getState().S.active.entries[1].sets[0].done).toBe(false)
  })

  it.each([
    ['wrong session', 'other:1000', 0, 0],
    ['old start time', 'manual-test:999', 0, 0],
    ['negative entry', sessionId, -1, 0],
    ['missing entry', sessionId, 2, 0],
    ['fractional entry', sessionId, 0.5, 0],
    ['string entry', sessionId, '0', 0],
    ['negative set', sessionId, 0, -1],
    ['missing set', sessionId, 0, 2],
    ['fractional set', sessionId, 0, 0.5],
    ['string set', sessionId, 0, '0'],
  ])('rejects a %s', (_name, requestedSession, entryIdx, setIdx) => {
    expect(useUI.getState().startManualSet?.(requestedSession, entryIdx, setIdx)).toBe(false)
    expect(useUI.getState().manualSet).toBeNull()
  })

  it('rejects a workout that has not started', async () => {
    useStore.getState().S.active.start = null

    expect(useUI.getState().startManualSet?.('manual-test:null', 0, 0)).toBe(false)
    expect(useUI.getState().manualSet).toBeNull()
  })

  it('rejects a missing workout', async () => {
    useStore.setState({ S: { ...useStore.getState().S, active: null } })

    expect(useUI.getState().startManualSet?.(sessionId, 0, 0)).toBe(false)
    expect(useUI.getState().manualSet).toBeNull()
  })

  it('rejects a completed row', async () => {
    useStore.getState().S.active.entries[0].sets[0].done = true

    expect(useUI.getState().startManualSet?.(sessionId, 0, 0)).toBe(false)
    expect(useUI.getState().manualSet).toBeNull()
  })

  it('rejects another set while a manual set is executing', async () => {
    useUI.setState({ manualSet: runningSet })

    expect(useUI.getState().startManualSet?.(sessionId, 0, 1)).toBe(false)
    expect(useUI.getState().manualSet).toMatchObject(runningSet)
  })

  it('rejects manual execution during rest', async () => {
    await useUI.getState().startRest(90)

    expect(useUI.getState().startManualSet?.(sessionId, 0, 0)).toBe(false)
    expect(useUI.getState().timer.left).toBe(90)
    expect(useUI.getState().manualSet).toBeNull()
  })

  it.each(['work', 'rest'])('rejects manual execution during timed %s', async phase => {
    await useUI.getState().startWork(30, 'Hold')
    if (phase === 'rest') await useUI.getState().startRest(90)

    expect(useUI.getState().startManualSet?.(sessionId, 0, 0)).toBe(false)
    expect(useUI.getState().work.phase).toBe(phase)
    expect(useUI.getState().manualSet).toBeNull()
  })

  it('dismisses a finished timed overlay when starting manual execution', async () => {
    await useUI.getState().startWork(1, 'Hold')
    await vi.advanceTimersByTimeAsync(1000)
    expect(useUI.getState().work.phase).toBe('done')

    expect(useUI.getState().startManualSet?.(sessionId, 0, 0)).toBe(true)

    expect(useUI.getState().work).toBeNull()
    expect(useUI.getState().manualSet).toMatchObject(runningSet)
  })

  it('replaces execution state belonging to an earlier session', async () => {
    useUI.setState({ manualSet: { ...runningSet, sessionId: 'manual-test:999' } })

    expect(useUI.getState().startManualSet?.(sessionId, 0, 1)).toBe(true)
    expect(useUI.getState().manualSet).toMatchObject({ ...runningSet, setIdx: 1 })
  })

  it('replaces execution state whose exercise was removed', async () => {
    useUI.setState({ manualSet: { ...runningSet, exerciseId: 'removed-exercise' } })

    expect(useUI.getState().startManualSet?.(sessionId, 1, 0)).toBe(true)
    expect(useUI.getState().manualSet?.exerciseId).toBe('row')
  })

  it('stopping manual execution leaves the training log and rest untouched', async () => {
    useUI.setState({ manualSet: runningSet })
    await useUI.getState().startRest(90)
    useUI.setState({ manualSet: runningSet })
    const before = clone(useStore.getState().S)

    useUI.getState().stopManualSet?.()

    expect(useUI.getState().manualSet).toBeNull()
    expect(useUI.getState().timer.left).toBe(90)
    expect(useStore.getState().S).toEqual(before)
  })

  it('adds only the time spent executing a manual set to the workout duration', async () => {
    useStore.getState().S.active.durationMs = 0
    useUI.setState({ manualSet: { ...runningSet, startedAt: Date.now() } })

    await vi.advanceTimersByTimeAsync(12_000)
    useUI.getState().stopManualSet(true)

    expect(useStore.getState().S.active.durationMs).toBe(12_000)
  })

  it('adds a completed rest period but never the idle time after it ends', async () => {
    useStore.getState().S.active.durationMs = 0

    await useUI.getState().startRest(30)
    await vi.advanceTimersByTimeAsync(30_000)
    await vi.advanceTimersByTimeAsync(120_000)

    expect(useStore.getState().S.active.durationMs).toBe(30_000)
  })

  it('adds the actual portion of a timed set when it is stopped early', async () => {
    useStore.getState().S.active.durationMs = 0

    await useUI.getState().startWork(45, 'Hold')
    await vi.advanceTimersByTimeAsync(12_000)
    useUI.getState().finishWorkEarly(); await flush()

    expect(useStore.getState().S.active.durationMs).toBe(12_000)
  })

  it('caps the timed-flow rest at its configured duration after the countdown ends', async () => {
    useStore.getState().S.active.durationMs = 0

    await useUI.getState().startWork(10, 'Hold')
    await vi.advanceTimersByTimeAsync(10_000)
    await useUI.getState().startRest(30)
    await vi.advanceTimersByTimeAsync(30_000)
    await vi.advanceTimersByTimeAsync(120_000)

    expect(useStore.getState().S.active.durationMs).toBe(40_000)
  })

  it('starting rest clears manual execution and finishing rest waits for another Play', async () => {
    useUI.setState({ manualSet: runningSet })

    await useUI.getState().startRest(2)

    expect(useUI.getState().manualSet).toBeNull()
    await vi.advanceTimersByTimeAsync(2000)
    expect(useUI.getState().timer).toBeNull()
    expect(useUI.getState().manualSet).toBeNull()
    expect(useStore.getState().S.active.entries[0].sets.map(set => set.done)).toEqual([false, false])
    expect(useUI.getState().startManualSet?.(sessionId, 0, 1)).toBe(true)
  })

  it('clears manual execution even when rest has no duration', async () => {
    useUI.setState({ manualSet: runningSet })

    await useUI.getState().startRest(0)

    expect(useUI.getState().manualSet).toBeNull()
    expect(useUI.getState().timer).toBeNull()
  })

  it('starting a timed set clears stale manual execution', async () => {
    useUI.setState({ manualSet: { ...runningSet, sessionId: 'previous-workout:500' } })

    await useUI.getState().startWork(30, 'Hold')

    expect(useUI.getState().manualSet).toBeNull()
    expect(useUI.getState().work.phase).toBe('work')
    expect(useUI.getState().work.left).toBe(30)
  })

  it.each(['expires', 'is skipped'])('returns to ready when timed rest %s after a completed hold', async restAction => {
    let restCompleted = 0
    await useUI.getState().startWork(2, 'Hold', async elapsed => {
      useStore.getState().update(state => { const row = state.active.entries[0].sets[0]; row.sec = elapsed; row.done = true })
      await useUI.getState().startRest(3, () => { restCompleted++ })
    }, { entryIdx: 0, setIdx: 0, onNext: () => useUI.getState().startWork(30, 'Next hold') })
    await vi.advanceTimersByTimeAsync(2000)
    expect(useUI.getState().work.phase).toBe('rest')
    expect(useUI.getState().work.restLeft).toBe(3)
    expect(useStore.getState().S.active.entries[0].sets[0]).toMatchObject({ sec: 2, done: true })

    await expect((async () => {
      if (restAction === 'expires') await vi.advanceTimersByTimeAsync(3000)
      else { useUI.getState().skipWorkRest(); await flush() }
    })()).resolves.toBeUndefined()

    expect(useUI.getState().work).toBeNull()
    expect(useUI.getState().timer).toBeNull()
    expect(useUI.getState().manualSet).toBeNull()
    expect(restCompleted).toBe(1)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(useUI.getState().work).toBeNull()
    expect(useUI.getState().manualSet).toBeNull()
    expect(restCompleted).toBe(1)
    expect(useStore.getState().S.active.entries[0].sets.map(set => set.done)).toEqual([true, false])
  })
})
