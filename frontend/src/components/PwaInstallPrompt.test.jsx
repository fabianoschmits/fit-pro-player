// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PwaInstallInvitation } from './PwaInstallPrompt.jsx'

const mocks = vi.hoisted(() => ({ state: { S: { onboardingDone: true } }, ui: { sheets: [], openSheet: vi.fn() }, snapshot: { installed: false } }))
vi.mock('../store/useStore.js', () => ({ useStore: selector => selector(mocks.state) }))
vi.mock('../store/useUI.js', () => {
  const useUI = selector => selector(mocks.ui)
  useUI.getState = () => mocks.ui
  return { useUI }
})
vi.mock('../lib/pwa-install.js', () => ({ detectInstallTarget: () => ({ platform: 'desktop' }), pwaInstaller: { start: vi.fn(), subscribe: () => () => {}, getSnapshot: () => mocks.snapshot } }))
let container, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  mocks.state.S = { onboardingDone: true }
  mocks.ui.sheets = []
  mocks.ui.openSheet.mockReset()
  container = document.createElement('div'); document.body.append(container); root = createRoot(container)
})
afterEach(() => { act(() => root.unmount()); container.remove() })
it('opens the guide only after an explicit invitation click and hides during protected tasks', () => {
  act(() => root.render(<PwaInstallInvitation />))
  expect(mocks.ui.openSheet).not.toHaveBeenCalled()
  expect(container.querySelector('aside')).not.toBeNull()
  act(() => container.querySelector('button').click())
  expect(mocks.ui.openSheet).toHaveBeenCalledTimes(1)
  for (const state of [{ onboardingDone: false }, { onboardingDone: true, active: { id: 'live' } }]) {
    mocks.state.S = state
    act(() => root.render(<PwaInstallInvitation />))
    expect(container.querySelector('aside')).toBeNull()
  }
  mocks.state.S = { onboardingDone: true }
  mocks.ui.sheets = [{ id: 'editor' }]
  act(() => root.render(<PwaInstallInvitation />))
  expect(container.querySelector('aside')).toBeNull()
})
