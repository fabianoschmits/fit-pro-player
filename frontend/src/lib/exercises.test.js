import { describe, expect, it } from 'vitest'
import { EXDB as SOURCE_EXERCISES } from './exercises-data.js'
import {
  EXDB,
  EXIDX,
  PENDING_EXERCISE_COUNT,
  PROFESSIONAL_EXERCISES,
  exerciseName,
  isAvailableExercise,
} from './exercises.js'
import { ACTIVE_EXERCISE_IDS } from './exercise-catalogue.js'
import { EXERCISE_SPRITE_POPULARITY_IDS, hasExerciseGuideAsset } from './exercise-guide-assets.js'
import { EXERCISE_3D_IDS } from './exercise-3d-ids.js'
import { EXTRA_EXERCISES } from './exercises-overlay.js'

describe('active exercise catalogue', () => {
  it('shares exactly the same catalogue with professionals', () => {
    expect(PROFESSIONAL_EXERCISES).toBe(EXDB)
  })

  it('offers sprite-backed and 3D-reviewed exercises (665 after the expansion)', () => {
    expect(EXDB).toHaveLength(665)
    expect(new Set(EXDB.map(exercise => exercise.id))).toEqual(new Set(ACTIVE_EXERCISE_IDS))
    // Every active exercise has a validated sprite, a reviewed 3D clip, or both.
    const with3d = new Set(EXERCISE_3D_IDS)
    expect(EXDB.every(exercise => hasExerciseGuideAsset(exercise) || with3d.has(exercise.id))).toBe(true)
    expect(EXDB.filter(exercise => with3d.has(exercise.id))).toHaveLength(635)
    expect(EXDB.filter(hasExerciseGuideAsset)).toHaveLength(156)
  })

  it('offers each movement only once, by id and by displayed name', () => {
    const ids = EXDB.map(exercise => exercise.id)
    expect(new Set(ids).size).toBe(EXDB.length)
    const ptNames = EXDB.map(exercise => exerciseName(exercise).trim().toLocaleLowerCase())
    expect(new Set(ptNames).size).toBe(EXDB.length)
    const enNames = EXDB.map(exercise => exercise.n.trim().toLocaleLowerCase())
    expect(new Set(enNames).size).toBe(EXDB.length)
  })

  it('puts the researched popularity order first', () => {
    expect(EXDB.slice(0, EXERCISE_SPRITE_POPULARITY_IDS.length).map(exercise => exercise.id))
      .toEqual(EXERCISE_SPRITE_POPULARITY_IDS)
  })

  it('keeps pending source rows resolvable for existing plans and history', () => {
    expect(PENDING_EXERCISE_COUNT).toBe(SOURCE_EXERCISES.length + EXTRA_EXERCISES.length - EXDB.length)
    const pending = SOURCE_EXERCISES.find(exercise => !isAvailableExercise(exercise.id))
    expect(pending).toBeTruthy()
    expect(EXDB).not.toContain(pending)
    expect(EXIDX[pending.id]).toBe(pending)
  })

  it('resolves overlay exercises created from the 3D project', () => {
    for (const extra of EXTRA_EXERCISES) {
      expect(EXIDX[extra.id]).toBe(extra)
      expect(isAvailableExercise(extra.id)).toBe(true)
    }
  })
})
