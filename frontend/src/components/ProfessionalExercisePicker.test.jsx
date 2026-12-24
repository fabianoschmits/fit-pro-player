// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./ExerciseGuideAnimation.jsx', () => ({
  default: () => <div data-testid="sprite" />,
}))

import ProfessionalExercisePicker from './ProfessionalExercisePicker.jsx'

const exercise = {
  id: '0025',
  name: 'Barbell bench press',
  name_pt: 'Supino com barra',
  bp: 'chest',
  tg: 'pectorals',
  eq: 'barbell',
}

let container
let root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn(() => ({
      matches: false,
      media: '(prefers-reduced-motion: reduce)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  })
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})

describe('ProfessionalExercisePicker 3D scope', () => {
  it('keeps the collapsed row on the previous sprite and uses fixed 3D only expanded', () => {
    act(() => root.render(
      <ProfessionalExercisePicker
        exercises={[exercise]}
        selectedIds={new Set()}
        exerciseCount={0}
        dayLabel="Segunda"
        onAdd={vi.fn()}
        onClose={vi.fn()}
      />,
    ))
    expect(document.body.querySelector('[data-exercise-3d]')).toBeNull()
    expect(document.body.querySelector('.exercise-sprite-thumb, .exercise-muscle-thumb')).toBeTruthy()

    const toggle = document.body.querySelector('.professional-picker-preview-button')
    act(() => toggle.dispatchEvent(new MouseEvent('click', { bubbles: true })))

    const media = document.body.querySelector('.professional-exercise-animation [data-exercise-3d="0025"]')
    expect(media).toBeTruthy()
    expect(media.getAttribute('data-exercise-3d-mode')).toBe('fixed')
    expect(media.getAttribute('data-exercise-3d-camera')).toBe('fixed')
    expect(media.getAttribute('data-exercise-3d-rotation')).toBe('none')
  })
})
