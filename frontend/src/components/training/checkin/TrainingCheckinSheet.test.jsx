// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DEF, useStore } from '../../../store/useStore.js'
import { useUI } from '../../../store/useUI.js'
import { openTrainingCheckin } from '../../../lib/training-checkin-state.js'

vi.mock('../../../auth/auth-context.js', () => ({ useOptionalAuth: () => null }))
vi.mock('../../../lib/supabase-client.js', () => ({ getBrowserSupabaseClient: () => null }))
vi.mock('./TrainingCheckinSharing.jsx', () => ({ default: ({ onChange }) => <button type="button" data-share onClick={() => onChange([{ relationshipId: 'coach', reasons: ['fatigue'], sensitiveConsent: false }])}>Compartilhar motivo</button> }))

let root, host, sheet, confirm, originalConfirm
const click = element => act(async () => element.click())
async function open(initialView = 'response', onReturn = undefined) {
  await act(async () => {
    await openTrainingCheckin('workout', undefined, onReturn, initialView)
    sheet = useUI.getState().sheets.at(-1)
    root.render(sheet.render(() => useUI.getState().requestCloseSheet(sheet.id, 'complete'), { id: sheet.id }))
  })
}
beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await useStore.getState().activateLocalScope(null)
  const state = structuredClone(DEF)
  state.workouts = [{ id: 'workout', d: '2026-12-11', entries: [], comparison: { version: 1, origin: 'personal', planned: [], adjusted: [], flexApplied: false } }]
  useStore.setState({ S: state, ready: true })
  useUI.getState().clearSheetsForScope()
  originalConfirm = window.confirm; confirm = window.confirm = vi.fn(() => false)
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove(); useUI.getState().clearSheetsForScope(); window.confirm = originalConfirm; vi.restoreAllMocks()
})

it('keeps a changed response for every dismissal path until discard is confirmed', async () => {
  await open()
  await click(host.querySelector('.training-checkin-options button'))
  for (const reason of ['backdrop', 'escape', 'back', 'gesture', 'programmatic', 'closeAll']) {
    let closed
    await act(async () => { closed = await useUI.getState().requestCloseSheet(sheet.id, reason) })
    expect(closed).toBe(false)
    expect(useUI.getState().sheets.some(item => item.id === sheet.id)).toBe(true)
    expect(host.querySelector('.training-checkin-options button').getAttribute('aria-pressed')).toBe('true')
  }
  confirm.mockReturnValue(true)
  await act(async () => expect(await useUI.getState().requestCloseSheet(sheet.id, 'escape')).toBe(true))
  expect(useUI.getState().sheets).toHaveLength(0)
})

it('does not prompt when a reason selection is reverted', async () => {
  await open()
  const reason = host.querySelector('.training-checkin-options button')
  await click(reason); await click(reason)
  await act(async () => expect(await useUI.getState().requestCloseSheet(sheet.id, 'backdrop')).toBe(true))
  expect(confirm).not.toHaveBeenCalled()
})

it('preserves an optional note when dismissal is refused', async () => {
  await open()
  const textarea = host.querySelector('textarea')
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(textarea, 'Observação ainda em edição')
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await act(async () => expect(await useUI.getState().requestCloseSheet(sheet.id, 'escape')).toBe(false))
  expect(textarea.value).toBe('Observação ainda em edição')
  expect(confirm).toHaveBeenCalledOnce()
})

it('guards privacy-only changes after returning from sharing preferences', async () => {
  await open('privacy')
  await click(host.querySelector('[data-share]'))
  await click(host.querySelector('.training-checkin-sheet > .btn'))
  await act(async () => expect(await useUI.getState().requestCloseSheet(sheet.id, 'back')).toBe(false))
  expect(confirm).toHaveBeenCalledOnce()
})

it('does not dismiss or return from an edited saved response when discard is refused', async () => {
  const state = useStore.getState().S
  useStore.setState({ S: { ...state, trainingCheckIns: { workout: { version: 1, status: 'answered', reasons: ['fatigue'], note: '' } } } })
  const onReturn = vi.fn()
  await open('response', onReturn)
  await click(host.querySelector('.training-checkin-options button'))
  await click(host.querySelector('form > .btn.ghost'))
  expect(useUI.getState().sheets.some(item => item.id === sheet.id)).toBe(true)
  expect(onReturn).not.toHaveBeenCalled()
  expect(useStore.getState().S.trainingCheckIns.workout.reasons).toEqual(['fatigue'])
})

it('closes a successfully saved response without asking to discard it', async () => {
  await open()
  await click(host.querySelector('.training-checkin-options button'))
  await act(async () => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
  expect(useStore.getState().S.trainingCheckIns.workout.status).toBe('answered')
  expect(useUI.getState().sheets).toHaveLength(0)
  expect(confirm).not.toHaveBeenCalled()
})
