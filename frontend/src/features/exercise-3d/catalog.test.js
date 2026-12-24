import { describe, expect, it } from 'vitest'
import {
  EXERCISE_3D_EXECUTION,
  EXERCISE_3D_EXECUTION_IDS,
  exercise3dFor,
  hasExercise3d,
} from './catalog.js'

describe('exercise 3D execution catalogue', () => {
  it('maps only the seven requested FPP exercises', () => {
    expect([...EXERCISE_3D_EXECUTION_IDS].sort()).toEqual(['0025', '0047', '0201', '0227', '0334', '0405', '2138'])
    expect(Object.fromEntries(Object.values(EXERCISE_3D_EXECUTION).map(entry => [entry.exerciseId, entry.clipId]))).toEqual({
      '0025': 'barbell-bench-press',
      '0405': 'dumbbell-seated-overhead-press',
      '0047': 'barbell-incline-bench-press',
      '0334': 'dumbbell-lateral-raise',
      '0201': 'cable-bar-pushdown',
      '0227': 'cable-pec-fly',
      '2138': 'indoor-cycling-spin',
    })
  })

  it('carries no worked-muscle paint metadata for the avatar', () => {
    for (const entry of Object.values(EXERCISE_3D_EXECUTION)) {
      expect(entry).not.toHaveProperty('muscles')
    }
  })

  it('does not enable 3D for unmapped or pilot-only exercises', () => {
    expect(hasExercise3d({ id: '0025' })).toBe(true)
    expect(hasExercise3d({ id: '0043' })).toBe(false) // squat was pilot-only
    expect(hasExercise3d({ id: '0198' })).toBe(false) // lat pulldown was pilot-only
    expect(hasExercise3d({ id: '0032' })).toBe(false) // deadlift was pilot-only
    expect(exercise3dFor(null)).toBeNull()
  })
})
