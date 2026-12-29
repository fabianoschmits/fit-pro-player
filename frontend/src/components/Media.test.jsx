// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./ExerciseGuideAnimation.jsx', () => ({
  default: ({ playing }) => <div data-testid="sprite" data-playing={String(playing)} />,
}))

vi.mock('../lib/exercise-guide-assets.js', async importOriginal => ({
  ...(await importOriginal()),
  hasExerciseGuideAsset: () => true,
}))

import Media, { Thumb } from './Media.jsx'
import Dialog from './Dialog.jsx'
import { useStore } from '../store/useStore.js'

const EXERCISE = { id: '0001', name: 'Abdominal 3/4', name_pt: 'Abdominal 3/4' }
let container
let root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.useFakeTimers()
  vi.setSystemTime(1_000_000)
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn(() => ({
      matches: false,
      media: '(prefers-reduced-motion: reduce)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  })
  Object.defineProperty(window, 'IntersectionObserver', {
    configurable: true,
    value: class IntersectionObserver {
      constructor(callback) { this.callback = callback }
      observe(target) { this.callback([{ target, intersectionRatio: 1 }]) }
      disconnect() {}
    },
  })
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Media SVG playback', () => {
  it('uses fixed-camera 3D outside execution and auto-orbit 3D in execution', () => {
    Object.defineProperty(window, 'WebGLRenderingContext', { configurable: true, value: function WebGLRenderingContext() {} })
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({})
    const mapped = { id: '0334', name: 'Dumbbell lateral raise', name_pt: 'Elevação lateral com halteres' }
    act(() => root.render(<Media ex={mapped} />))
    let media = container.querySelector('[data-exercise-3d="0334"]')
    expect(media).toBeTruthy()
    expect(media.getAttribute('data-exercise-3d-mode')).toBe('fixed')
    expect(media.getAttribute('data-exercise-3d-camera')).toBe('fixed')
    expect(media.getAttribute('data-exercise-3d-rotation')).toBe('none')
    expect(media.querySelector('.exercise-media-3d-rotation')).toBeNull()
    expect(container.querySelector('[data-testid="sprite"]')).toBeNull()

    act(() => root.render(<Media ex={mapped} execution3d />))
    media = container.querySelector('[data-exercise-3d="0334"]')
    expect(media.getAttribute('data-exercise-3d-mode')).toBe('execution')
    expect(media.getAttribute('data-exercise-3d-camera')).toBe('auto-orbit')
    expect(media.getAttribute('data-exercise-3d-rotation')).toBe('locked')
  })

  it('matches the avatar to the configured sex, reacts to changes, and lets a student override', () => {
    Object.defineProperty(window, 'WebGLRenderingContext', { configurable: true, value: function WebGLRenderingContext() {} })
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({})
    const mapped = { id: '0334', name: 'Dumbbell lateral raise', name_pt: 'Elevação lateral com halteres' }
    const previous = useStore.getState().S.profile?.sex
    try {
      act(() => useStore.getState().update(state => { state.profile.sex = 'female' }))
      act(() => root.render(<Media ex={mapped} execution3d />))
      let media = container.querySelector('[data-exercise-3d="0334"]')
      expect(media.getAttribute('data-exercise-3d-sex')).toBe('female')
      expect(media.getAttribute('data-exercise-3d-shorts')).toBe('grey-tight-short')
      expect(media.getAttribute('data-exercise-3d-female-apex')).toBe('smooth')

      // Changing the configuration swaps the model in the same session.
      act(() => useStore.getState().update(state => { state.profile.sex = 'male' }))
      media = container.querySelector('[data-exercise-3d="0334"]')
      expect(media.getAttribute('data-exercise-3d-sex')).toBe('male')

      // A professional viewing a female student sees the female avatar
      // even though the logged-in profile is male.
      act(() => root.render(<Media ex={mapped} avatarSex="female" />))
      media = container.querySelector('[data-exercise-3d="0334"]')
      expect(media.getAttribute('data-exercise-3d-sex')).toBe('female')
    } finally {
      act(() => useStore.getState().update(state => { state.profile.sex = previous }))
    }
  })

  it('keeps history thumbnails on the previous BodyMap, never 3D', () => {
    const mapped = { id: '0025', name: 'Barbell bench press', name_pt: 'Supino com barra' }
    act(() => root.render(<Thumb ex={mapped} />))
    expect(container.querySelector('[data-exercise-3d]')).toBeNull()
    expect(container.querySelector('.exercise-muscle-thumb')).toBeTruthy()
  })

  it('keeps sprite animation for a sprite-only exercise outside execution', () => {
    const spriteOnly = { id: '0006', name: 'Alternate heel touchers', name_pt: 'Toque alternado nos calcanhares' }
    act(() => root.render(<Media ex={spriteOnly} />))
    expect(container.querySelector('[data-exercise-3d]')).toBeNull()
    expect(container.querySelector('[data-testid="sprite"]')).toBeTruthy()
  })

  it('keeps the old sprite hidden while mapped 3D is loading', () => {
    const mapped = { id: '0334', name: 'Dumbbell lateral raise', name_pt: 'Elevação lateral com halteres' }
    Object.defineProperty(window, 'WebGLRenderingContext', { configurable: true, value: function WebGLRenderingContext() {} })
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({})

    act(() => root.render(<Media ex={mapped} execution3d />))

    const media = container.querySelector('[data-exercise-3d="0334"]')
    expect(media.getAttribute('data-exercise-3d-status')).toBe('loading')
    expect(media.querySelector('.exercise-media-3d-loading')).toBeTruthy()
    expect(media.querySelector('[data-testid="sprite"]')).toBeNull()
    expect(media.querySelector('.exercise-media-3d-rotation')).toBeNull()
  })

  it('shows the old sprite only when 3D cannot start', () => {
    const mapped = { id: '0334', name: 'Dumbbell lateral raise', name_pt: 'Elevação lateral com halteres' }
    Object.defineProperty(window, 'WebGLRenderingContext', { configurable: true, value: undefined })

    act(() => root.render(<Media ex={mapped} execution3d />))

    const media = container.querySelector('[data-exercise-3d="0334"]')
    expect(media.getAttribute('data-exercise-3d-status')).toBe('error')
    expect(media.querySelector('.exercise-media-3d-loading')).toBeNull()
    expect(media.querySelector('[data-testid="sprite"]')).toBeTruthy()
  })
  it('keeps nested muscle popup focus above the exercise dialog and restores its trigger', async () => {
    const close = vi.fn()
    act(() => root.render(<Dialog title="Exercício" onClose={close}><Media ex={EXERCISE} /></Dialog>))
    const trigger=document.querySelector('.media-muscles')
    act(() => { trigger.focus(); trigger.click() })
    const popup=document.querySelector('.media-muscles-pop')
    expect(popup.contains(document.activeElement)).toBe(true)
    await act(async () => popup.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})))
    expect(document.querySelector('.media-muscles-pop')).toBeNull()
    expect(document.activeElement).toBe(trigger)
    expect(close).not.toHaveBeenCalled()
  })
  it('starts automatically even with reduced motion, and lets the user pause', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn(() => ({
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    })
    act(() => root.render(<Media ex={EXERCISE} />))

    const button = container.querySelector('.media-playback')
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('true')
    expect(container.querySelector('.exercise-muscle-overlay')).toBeFalsy()
    expect(container.querySelector('.media-muscles')).toBeTruthy()
    expect(button.getAttribute('aria-label')).toMatch(/pausar|pause/i)

    act(() => button.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('true')

    act(() => { vi.advanceTimersByTime(500) })
    act(() => button.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('false')
    expect(button.getAttribute('aria-label')).toMatch(/reproduzir|play/i)

    act(() => container.querySelector('.exmedia').dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('true')
  })

  it('continues playing after the user minimizes the animation', () => {
    act(() => useStore.getState().update(state => { state.mediaSize = 'full' }))
    act(() => root.render(<Media ex={EXERCISE} minimizable />))
    const sizeToggle = container.querySelector('.media-size-toggle')
    act(() => sizeToggle.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(container.querySelector('.exmedia').classList.contains('mini')).toBe(true)
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('true')
  })

  it('portals the muscle map above the app, pauses playback, and restores both playback and focus', () => {
    act(() => root.render(<Media ex={EXERCISE} />))
    act(() => { vi.advanceTimersByTime(500) })
    const trigger = container.querySelector('.media-muscles')
    trigger.focus()
    act(() => trigger.dispatchEvent(new MouseEvent('click', { bubbles: true })))

    const dialog = document.body.querySelector('.media-muscles-pop')
    const close = document.body.querySelector('.media-muscles-close')
    expect(dialog).toBeTruthy()
    expect(container.querySelector('.media-muscles-pop')).toBeFalsy()
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.getAttribute('aria-labelledby')).toBeTruthy()
    expect(document.activeElement).toBe(close)
    expect(document.body.style.overflow).toBe('hidden')
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('false')

    act(() => close.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(document.body.querySelector('.media-muscles-scrim').classList.contains('is-closing')).toBe(true)
    act(() => { vi.advanceTimersByTime(150) })
    expect(document.body.querySelector('.media-muscles-pop')).toBeFalsy()
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('true')
    expect(document.activeElement).toBe(trigger)
    expect(document.body.style.overflow).toBe('')
  })

  it('closes with Escape without resuming a sprite that was paused before opening', async () => {
    act(() => root.render(<Media ex={EXERCISE} />))
    act(() => { vi.advanceTimersByTime(500) })
    const playback = container.querySelector('.media-playback')
    act(() => playback.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('false')

    const trigger = container.querySelector('.media-muscles')
    act(() => trigger.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(document.body.querySelector('[role="dialog"]')).toBeTruthy()
    await act(async () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })))

    expect(document.body.querySelector('[role="dialog"]')).toBeFalsy()
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })

  it('closes immediately when reduced motion is requested', () => {
    window.matchMedia.mockReturnValue({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
    act(() => root.render(<Media ex={EXERCISE} />))
    act(() => { vi.advanceTimersByTime(500) })
    act(() => container.querySelector('.media-muscles').dispatchEvent(new MouseEvent('click', { bubbles: true })))
    const close = document.body.querySelector('.media-muscles-close')
    act(() => close.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(document.body.querySelector('.media-muscles-pop')).toBeFalsy()
    expect(container.querySelector('[data-testid="sprite"]').dataset.playing).toBe('true')
  })
})
