import { describe, expect, it } from 'vitest'
import { ARMPIT_CORRECTION, armpitElevationFactor, armpitTorsoFactor } from './skin'

describe('armpit corrective deformation', () => {
  it('does not deform hanging or shoulder-height arms', () => {
    expect(armpitElevationFactor(-1)).toBe(0)
    expect(armpitElevationFactor(-0.4)).toBe(0)
    expect(armpitElevationFactor(0)).toBe(0)
  })

  it('increases progressively as the arm rises overhead', () => {
    const values = [0.05, 0.2, 0.4, 0.6, 0.72, 1].map(armpitElevationFactor)
    expect(values).toEqual([...values].sort((a, b) => a - b))
    expect(values[0]).toBeGreaterThan(0)
    expect(values.at(-1)).toBe(1)
  })

  it('keeps the correction bounded', () => {
    expect(ARMPIT_CORRECTION.torsoBlend).toBeGreaterThan(0)
    expect(ARMPIT_CORRECTION.torsoBlend).toBeLessThan(0.6)
    expect(ARMPIT_CORRECTION.inward).toBeLessThan(0.05)
  })

  it('does not treat reclined presses as upright overhead poses', () => {
    // Measured torso-up Y: barbell incline press, dumbbell incline press,
    // cable overhead extension, seated overhead press.
    expect(armpitTorsoFactor(0)).toBe(0)
    expect(armpitTorsoFactor(0.53)).toBe(0)
    expect(armpitTorsoFactor(0.682)).toBe(0)
    expect(armpitTorsoFactor(0.83)).toBeGreaterThan(0.85)
    expect(armpitTorsoFactor(0.99)).toBe(1)
    const values = [0.53, 0.7, 0.76, 0.83, 0.86, 1].map(armpitTorsoFactor)
    expect(values).toEqual([...values].sort((a, b) => a - b))
  })
})
