// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEF, useStore } from './store/useStore.js'
import { useUI } from './store/useUI.js'
import { t } from './lib/i18n.js'
import { confirmSheet, exConfigSheet, finishWorkout, workoutCompleteSheet } from './sheets.jsx'

vi.mock('./components/Media.jsx', () => ({ default: () => null, Thumb: () => null }))
vi.mock('./lib/sound.js', () => ({ beep: vi.fn(), vibrate: vi.fn() }))

let root, container
const mountSheet = () => {
  const sheet = useUI.getState().sheets.at(-1)
  act(() => root.render(sheet.render(() => useUI.getState().closeSheet(sheet.id), { id: sheet.id })))
  return sheet.id
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  useStore.setState({ S: structuredClone(DEF), persistence: { state: 'saved', error: null } })
  useUI.setState({ sheets: [], toastMsg: '' })
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('confirmed action feedback', () => {
  it('closes a pointer confirmation immediately after its real operation succeeds', async () => {
    vi.useFakeTimers()
    let removals = 0
    confirmSheet({ danger: true, onConfirm: () => { removals++ } })
    const id = mountSheet()
    const button = container.querySelector('button.danger')
    await act(async () => button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    await act(async () => vi.advanceTimersByTimeAsync(320))

    expect(removals).toBe(1)
    expect(button.getAttribute('data-state')).toBe('success')
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(false)
  })

  it('keeps a cancelled or invalid confirmation neutral and available', async () => {
    confirmSheet({ danger: true, onConfirm: () => false })
    const id = mountSheet()
    await act(async () => container.querySelector('button.danger').click())
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(true)
    expect(container.querySelector('button.danger').disabled).toBe(false)
    expect(container.querySelector('[data-state="success"]')).toBeNull()
    expect(container.querySelector('[role="status"][data-state="error"]')).toBeNull()
  })

  it('keeps confirmation open and executes once until an asynchronous deletion settles', async () => {
    let resolve
    let removals = 0
    confirmSheet({ danger: true, confirmText: 'Remover', onConfirm: () => { removals++; return new Promise(done => { resolve = done }) } })
    const id = mountSheet()
    const button = container.querySelector('button.danger')
    await act(async () => { button.click(); button.click() })

    expect(removals).toBe(1)
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(true)
    expect(button.disabled).toBe(true)
    expect(button.getAttribute('data-state')).toBe('loading')
    await act(async () => resolve())
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(false)
  })

  it('shows a failed confirmation in place and allows a successful retry', async () => {
    let reject
    let attempts = 0
    confirmSheet({ danger: true, confirmText: 'Remover', onConfirm: () => {
      attempts++
      return attempts === 1 ? new Promise((_, fail) => { reject = fail }) : Promise.resolve()
    } })
    const id = mountSheet()
    await act(async () => container.querySelector('button.danger').click())
    await act(async () => reject(new Error('offline')))

    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(true)
    expect(container.querySelector('[role="status"][data-state="error"]')).not.toBeNull()
    expect(container.querySelector('button.danger').disabled).toBe(false)
    await act(async () => container.querySelector('button.danger').click())
    expect(attempts).toBe(2)
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(false)
  })

  it('retries local durability without repeating a destructive index-based mutation', async () => {
    useStore.getState().update(s => { s.routines = [{ id: 'r', ex: [{ id: 'first' }, { id: 'second' }] }] })
    confirmSheet({ danger: true, onConfirm: () => useStore.getState().update(s => { s.routines[0].ex.splice(0, 1) }) })
    const id = mountSheet()
    const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('quota') })
    await act(async () => container.querySelector('button.danger').click())
    expect(useStore.getState().S.routines[0].ex).toEqual([{ id: 'second' }])
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(true)
    write.mockRestore()
    await act(async () => container.querySelector('button.danger').click())
    expect(useStore.getState().S.routines[0].ex).toEqual([{ id: 'second' }])
    expect(useStore.getState().persistence.state).toBe('saved')
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(false)
  })
})

describe('local workout persistence feedback', () => {
  it('opens the optional note and final save immediately after the last set', () => {
    useStore.getState().update(s => { s.active = { id: 'done', name: 'Treino', start: 1000, entries: [{ id: '0025', target: {}, sets: [{ w: 40, r: 8, done: true }] }] } })
    workoutCompleteSheet()
    mountSheet()
    expect(container.querySelector('#workout-finish-note')).not.toBeNull()
    expect(container.querySelector('button.primary').textContent).toContain(t('Finish workout'))
    expect(container.querySelector('button.ghost')).not.toBeNull()
  })
  it('offers early saving directly with an optional note and reports only performed work', async () => {
    useStore.getState().update(s => { s.active = { id: 'early', name: 'Treino', start: 1000, durationMs: 35000, entries: [
      { id: '0025', target: {}, sets: [{ w: 40, r: 8, done: true }, { w: 40, r: 8, done: false }] },
      { id: '0001', target: {}, sets: [{ w: 20, r: 8, done: false }] },
    ] } })
    finishWorkout()
    mountSheet()
    expect(container.querySelector('#workout-finish-note')).not.toBeNull()
    expect(container.querySelector('h3').textContent).toBe(t('Encerrar treino mais cedo?'))
    await act(async () => container.querySelector('button.primary').click())
    expect(useStore.getState().S.workouts[0].endedEarly).toBe(true)
    mountSheet()
    expect(container.querySelector('h3').textContent).toBe(t('Treino salvo · encerrado mais cedo'))
    const metrics = [...container.querySelectorAll('.finish-metric')].map(metric => metric.querySelector('.v').textContent)
    expect(metrics).toEqual(['35 s', '1', '320 kg', '1'])
  })
  it('stores the optional completion note with the workout history record', async () => {
    useStore.getState().update(s => { s.active = { id: 'a', name: 'Treino', start: 1000, entries: [{ id: '0025', target: {}, sets: [{ w: 40, r: 8, done: true }] }] } })
    finishWorkout()
    mountSheet()
    const note = container.querySelector('#workout-finish-note')
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(note, '  Aumentei a carga com controle.  ')
      note.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => container.querySelector('button.primary').click())

    expect(useStore.getState().S.workouts).toHaveLength(1)
    expect(useStore.getState().S.workouts[0].note).toBe('Aumentei a carga com controle.')
  })

  it('closes a saved pointer exercise configuration without delaying its continuation', async () => {
    vi.useFakeTimers()
    useStore.getState().update(s => { s.routines = [{ id: 'r', ex: [] }] })
    exConfigSheet({ id: '0025', n: 'Agachamento' }, { sets: 3, reps: 8, weight: 0 }, cfg => useStore.getState().update(s => { s.routines[0].ex.push(cfg) }))
    const id = mountSheet()
    const button = container.querySelector('button.primary')
    await act(async () => button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    await act(async () => vi.advanceTimersByTimeAsync(320))

    expect(useStore.getState().S.routines[0].ex).toHaveLength(1)
    expect(button.getAttribute('data-state')).toBe('success')
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(false)
    await act(async () => vi.advanceTimersByTimeAsync(520))
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(false)
  })

  it('keeps exercise configuration open when saving locally fails, then retries without cloud work', async () => {
    useStore.getState().update(s => { s.routines = [{ id: 'r', ex: [] }] })
    exConfigSheet({ id: '0025', n: 'Agachamento' }, { sets: 3, reps: 8, weight: 0 }, cfg => useStore.getState().update(s => { s.routines[0].ex.push(cfg) }))
    const id = mountSheet()
    const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('quota') })
    await act(async () => container.querySelector('button.primary').click())
    expect(useStore.getState().persistence.state).toBe('error')
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(true)
    expect(container.querySelector('[role="status"][data-state="error"]')).not.toBeNull()
    expect(container.querySelector('fieldset').disabled).toBe(true)

    write.mockRestore()
    await act(async () => container.querySelector('button.primary').click())
    expect(useStore.getState().persistence.state).toBe('saved')
    expect(useStore.getState().S.routines[0].ex).toHaveLength(1)
    expect(useUI.getState().sheets.some(sheet => sheet.id === id)).toBe(false)
  })

  it('retains a failed completion and retries durability without duplicating history', async () => {
    useStore.getState().update(s => { s.active = { id: 'a', name: 'Treino', start: 1000, entries: [{ id: '0025', target: {}, sets: [{ w: 0, r: 8, done: true }] }] } })
    const flush = vi.spyOn(useStore.getState(), 'flushPersistence').mockResolvedValueOnce(false).mockResolvedValue(true)
    finishWorkout()
    const id=mountSheet()
    await act(async () => container.querySelector('button.primary').click())
    expect(useUI.getState().sheets.some(sheet=>sheet.id===id)).toBe(true)
    expect(useStore.getState().S.active).toBeNull()
    expect(useStore.getState().S.workouts).toHaveLength(1)
    expect(container.querySelector('[role="status"][data-state="error"]')).not.toBeNull()
    expect(container.querySelector('[data-state="success"]')).toBeNull()
    await act(async()=>container.querySelector('button.primary').click())
    expect(useStore.getState().S.workouts).toHaveLength(1)
    expect(useUI.getState().sheets.some(sheet=>sheet.id===id)).toBe(false)
    expect(flush).toHaveBeenCalledTimes(2)
  })
  it('keeps the active session when journal persistence fails and reuses its operation on retry', async () => {
    useStore.getState().update(s => { s.active={id:'journal-fixture',name:'Treino',start:1000,entries:[{id:'0025',target:{},sets:[{done:true,w:0,r:8}]}]} })
    const journal=vi.spyOn(useStore.getState(),'completeSessionRecovery').mockImplementationOnce(()=>{throw new Error('quota')}).mockResolvedValue({state:'queued'})
    finishWorkout();mountSheet()
    await act(async()=>container.querySelector('button.primary').click())
    expect(useStore.getState().S.active?.id).toBe('journal-fixture')
    expect(useStore.getState().S.workouts).toHaveLength(0)
    expect(container.querySelector('[role="status"][data-state="error"]')).not.toBeNull()
    await act(async()=>container.querySelector('button.primary').click())
    expect(useStore.getState().S.workouts).toHaveLength(1)
    expect(journal.mock.calls[0][1]).toBe(journal.mock.calls[1][1])
    expect(journal.mock.calls[0][0].workout.id).toBe(journal.mock.calls[1][0].workout.id)
  })

})
