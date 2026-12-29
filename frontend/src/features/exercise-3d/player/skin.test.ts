import { describe, expect, it } from 'vitest'
import {
  ARMPIT_CORRECTION,
  FEMALE_NIPPLE_CORRECTION,
  armpitElevationFactor,
  armpitTorsoFactor,
  femaleNippleBumpMask,
  femaleNippleMask,
} from './skin'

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

describe('female nipple smoothing', () => {
  const { centerX, centerY } = FEMALE_NIPPLE_CORRECTION

  it('is strongest at both breast apexes and fades with distance', () => {
    expect(femaleNippleMask(centerX, centerY, 0.136)).toBe(1)
    expect(femaleNippleMask(-centerX, centerY, 0.136)).toBe(1)
    const near = femaleNippleMask(centerX + 0.02, centerY, 0.13)
    const far = femaleNippleMask(centerX + 0.03, centerY, 0.12)
    expect(near).toBeGreaterThan(far)
    expect(far).toBeGreaterThan(0)
    expect(femaleNippleMask(centerX + 0.04, centerY, 0.12)).toBe(0)
    expect(femaleNippleMask(centerX, centerY + 0.04, 0.12)).toBe(0)
  })

  it('does not touch the back, sternum or tattoo area', () => {
    expect(femaleNippleMask(centerX, centerY, -0.12)).toBe(0)
    expect(femaleNippleMask(0, centerY, 0.12)).toBe(0)
    // FFP tattoo centre on the female chest.
    expect(femaleNippleMask(0.064, 1.325, 0.08)).toBe(0)
    expect(femaleNippleBumpMask(0.064, 1.325, 0.08)).toBe(0)
  })

  it('suppresses bump relief only in a tighter apex disc', () => {
    expect(femaleNippleBumpMask(centerX, centerY, 0.136)).toBe(1)
    expect(femaleNippleBumpMask(-centerX, centerY, 0.136)).toBe(1)
    expect(femaleNippleBumpMask(centerX + 0.03, centerY, 0.12)).toBe(0)
    expect(FEMALE_NIPPLE_CORRECTION.bumpOuterRadius)
      .toBeLessThan(FEMALE_NIPPLE_CORRECTION.outerRadius)
  })

  it('keeps the geometry change small enough to preserve breast volume', () => {
    expect(FEMALE_NIPPLE_CORRECTION.depth).toBeGreaterThan(0)
    expect(FEMALE_NIPPLE_CORRECTION.depth).toBeLessThanOrEqual(0.003)
    expect(FEMALE_NIPPLE_CORRECTION.outerRadius).toBeLessThanOrEqual(0.04)
    expect(FEMALE_NIPPLE_CORRECTION.smoothingLambda).toBeGreaterThan(0)
    expect(FEMALE_NIPPLE_CORRECTION.smoothingMu).toBeLessThan(0)
  })
})
