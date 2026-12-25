import { describe, expect, it } from 'vitest'
import { EXDB, exerciseName } from './exercises.js'
import { defaultConfig, modeOf } from './history.js'
import { musclesOf } from './muscles.js'
import {
  EXERCISE_DEFAULTS,
  EXTRA_EXERCISES,
  PT_INSTRUCTIONS_EXTRA,
  PT_NAME_OVERRIDES,
} from './exercises-overlay.js'

const VALID_BP = new Set(['waist', 'upper legs', 'back', 'lower legs', 'chest', 'upper arms', 'cardio', 'shoulders', 'lower arms', 'neck'])
const VALID_EQ = new Set(['body weight', 'cable', 'leverage machine', 'assisted', 'medicine ball', 'stability ball', 'band', 'barbell', 'rope', 'dumbbell', 'ez barbell', 'sled machine', 'upper body ergometer', 'kettlebell', 'olympic barbell', 'weighted', 'bosu ball', 'resistance band', 'roller', 'skierg machine', 'hammer', 'smith machine', 'wheel roller', 'stationary bike', 'tire', 'trap bar', 'elliptical machine', 'stepmill machine'])

describe('catalogue expansion overlay', () => {
  it('creates 371 exercises in the reserved id range with source shape', () => {
    expect(EXTRA_EXERCISES).toHaveLength(371)
    for (const ex of EXTRA_EXERCISES) {
      expect(ex.id).toMatch(/^90\d{3}$/)
      expect(Object.keys(ex).sort()).toEqual(['bp', 'eq', 'id', 'mg', 'n', 'sm', 'st', 'tg'])
      expect(VALID_BP.has(ex.bp), `${ex.id} bp ${ex.bp}`).toBe(true)
      expect(VALID_EQ.has(ex.eq), `${ex.id} eq ${ex.eq}`).toBe(true)
      expect(ex.st.length).toBeGreaterThanOrEqual(4)
      expect(PT_NAME_OVERRIDES[ex.id]).toBeTruthy()
      expect(PT_INSTRUCTIONS_EXTRA[ex.id]).toHaveLength(ex.st.length)
    }
  })

  it('gives every active exercise recognized muscles for BodyMap/statistics', () => {
    for (const ex of EXDB) {
      const load = musclesOf(ex)
      expect(Object.keys(load || {}).length, `${ex.id} ${ex.n}`).toBeGreaterThan(0)
    }
  })

  it('seeds a coherent prescription default for every expanded exercise', () => {
    for (const ex of EXDB) {
      const cfg = defaultConfig(ex.id)
      const mode = modeOf({ id: ex.id })
      expect(cfg.sets, ex.id).toBeGreaterThan(0)
      if (mode === 'cardio') {
        expect(cfg.min, ex.id).toBeGreaterThan(0)
        expect(cfg.speed, ex.id).toBeGreaterThan(0)
      } else if (mode === 'time') {
        expect(cfg.sec, ex.id).toBeGreaterThan(0)
      } else {
        expect(cfg.reps, ex.id).toBeGreaterThan(0)
        if (cfg.side) expect(cfg.reps % 2, ex.id).toBe(0)
        if (cfg.repsMin) expect(cfg.repsMin, ex.id).toBeLessThan(cfg.reps)
      }
    }
    // Holds and conditioning work never start as weight x reps or km/h.
    const byName = name => EXDB.find(ex => exerciseName(ex) === name)
    expect(modeOf({ id: byName('Prancha frontal nos cotovelos').id })).toBe('time')
    expect(modeOf({ id: '1160' })).toBe('reps') // burpee, filed under cardio in the dataset
    expect(modeOf({ id: '0630' })).toBe('time') // mountain climber
    expect(Object.keys(EXERCISE_DEFAULTS)).toHaveLength(519)
  })
})
