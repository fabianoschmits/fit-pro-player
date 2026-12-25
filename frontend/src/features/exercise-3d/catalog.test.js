import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { EXERCISE_SPRITE_EXERCISE_IDS } from '../../lib/exercise-guide-assets.js'
import {
  EXERCISE_3D_EXECUTION,
  EXERCISE_3D_EXECUTION_IDS,
  EXERCISE_3D_SPRITE_ONLY,
  exercise3dFor,
  hasExercise3d,
} from './catalog.js'

const manifest = JSON.parse(readFileSync(
  new URL('../../../../scripts/exercise-3d-manifest.json', import.meta.url),
  'utf8',
))
const manifestPaths = new Set(manifest.files.map(file => file.path))

describe('exercise 3D execution catalogue', () => {
  it('maps 635 exercises and keeps the 30 sprite-only sprite exercises unmapped', () => {
    const mapped = new Set(EXERCISE_3D_EXECUTION_IDS)
    const spriteOnly = new Set(Object.keys(EXERCISE_3D_SPRITE_ONLY))
    expect(EXERCISE_SPRITE_EXERCISE_IDS).toHaveLength(156)
    expect(mapped.size).toBe(635)
    expect(spriteOnly.size).toBe(30)
    expect([...mapped].filter(id => spriteOnly.has(id))).toEqual([])
    // The original sprite catalogue partitions into mapped + sprite-only;
    // the expansion adds source activations and created exercises on top.
    const spriteMapped = EXERCISE_SPRITE_EXERCISE_IDS.filter(id => mapped.has(id))
    expect(spriteMapped).toHaveLength(126)
    expect([...spriteMapped, ...spriteOnly].sort()).toEqual([...EXERCISE_SPRITE_EXERCISE_IDS].sort())
    for (const reason of Object.values(EXERCISE_3D_SPRITE_ONLY)) {
      expect(reason.length).toBeGreaterThan(20)
    }
  })

  it('keeps the audited match classes explicit', () => {
    const counts = {}
    for (const entry of Object.values(EXERCISE_3D_EXECUTION)) {
      counts[entry.className] = (counts[entry.className] || 0) + 1
      expect(entry.exerciseId).toBeTruthy()
      expect(entry.clipId).toBeTruthy()
      if (entry.className !== 'exact') expect(entry.note?.length).toBeGreaterThan(20)
    }
    expect(counts).toEqual({ exact: 610, close: 22, 'ambiguous-accepted': 3 })
    expect(Object.values(EXERCISE_3D_EXECUTION)
      .filter(entry => entry.className === 'ambiguous-accepted')
      .map(entry => entry.exerciseId)
      .sort()).toEqual(['0178', '0431', '0603'])
  })

  it('uses the corrected rope clip and keeps prescription-changing candidates out', () => {
    expect(exercise3dFor('1722')?.clipId).toBe('cable-rope-overhead-tricep-extension')
    expect(exercise3dFor('0043')?.clipId).toBe('barbell-squat')
    expect(exercise3dFor('0198')?.clipId).toBe('lat-pulldown')
    expect(exercise3dFor('0032')?.clipId).toBe('barbell-deadlift')
    for (const id of ['0019', '0044', '1253', '1387', '0447', '0572', '1755', '0006']) {
      expect(hasExercise3d(id)).toBe(false)
      expect(EXERCISE_3D_SPRITE_ONLY[id]).toBeTruthy()
    }
    expect(exercise3dFor(null)).toBeNull()
  })

  it('references only manifest clips, for both bodies, with no extra clips', () => {
    const mappedClips = new Set(Object.values(EXERCISE_3D_EXECUTION).map(entry => entry.clipId))
    expect(mappedClips.size).toBe(633)
    for (const clipId of mappedClips) {
      expect(manifestPaths.has(`clips/${clipId}-male.bin`)).toBe(true)
      expect(manifestPaths.has(`clips/${clipId}-female.bin`)).toBe(true)
    }
    const manifestClips = new Set(manifest.files
      .filter(file => file.path.startsWith('clips/'))
      .map(file => file.path.replace(/^clips\//, '').replace(/-(male|female)\.bin$/, '')))
    expect([...manifestClips].sort()).toEqual([...mappedClips].sort())
    expect(manifestPaths.has('skins/male.jpg')).toBe(true)
    expect(manifestPaths.has('skins/female.jpg')).toBe(true)
    expect(manifest.files.some(file => file.path.startsWith('rigs/'))).toBe(true)
    expect(manifest.files.some(file => file.path.startsWith('equipment/'))).toBe(true)
    for (const file of manifest.files) {
      expect(file.bytes).toBeGreaterThan(0)
      expect(file.sha256).toMatch(/^[a-f0-9]{64}$/)
    }
  })

  it('carries no worked-muscle paint metadata for the avatar', () => {
    for (const entry of Object.values(EXERCISE_3D_EXECUTION)) {
      expect(entry).not.toHaveProperty('muscles')
    }
  })
})
