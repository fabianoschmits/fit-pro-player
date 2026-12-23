import { describe, expect, it } from 'vitest'
import { EXERCISE_3D_PILOT, EXERCISE_3D_PILOT_IDS, clampExercise3dSpeed, exercise3dFor } from './catalog.js'

describe('exercise 3D pilot catalogue', () => {
  it('contains only the five exact pilot mappings', () => {
    expect(EXERCISE_3D_PILOT_IDS).toEqual(['0025', '0043', '0198', '0032', '0334'])
    expect(Object.values(EXERCISE_3D_PILOT).map(item => item.clipId)).toEqual([
      'barbell-bench-press', 'barbell-squat', 'lat-pulldown', 'barbell-deadlift', 'dumbbell-lateral-raise',
    ])
    expect(exercise3dFor({ id: '9999' })).toBeNull()
  })
  it('clamps speed to the supported range', () => {
    expect(clampExercise3dSpeed(0)).toBe(1)
    expect(clampExercise3dSpeed(0.1)).toBe(0.25)
    expect(clampExercise3dSpeed(3)).toBe(2)
  })
})
