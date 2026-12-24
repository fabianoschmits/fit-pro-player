import { describe, expect, it } from 'vitest'
import { buildShortsGeometry } from './shorts'

function bounds(positions: Float32Array) {
  const result = {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
    minZ: Infinity,
    maxZ: -Infinity,
  }
  for (let i = 0; i < positions.length; i += 3) {
    result.minX = Math.min(result.minX, positions[i])
    result.maxX = Math.max(result.maxX, positions[i])
    result.minY = Math.min(result.minY, positions[i + 1])
    result.maxY = Math.max(result.maxY, positions[i + 1])
    result.minZ = Math.min(result.minZ, positions[i + 2])
    result.maxZ = Math.max(result.maxZ, positions[i + 2])
  }
  return result
}

describe('smooth lofted gym shorts', () => {
  it.each([
    [false, 1.098, 0.802, 0.222],
    [true, 1.028, 0.758, 0.202],
  ])('has exact waist/hem loops and controlled width (female=%s)', (female, waist, hem, maxX) => {
    const geometry = buildShortsGeometry(female)
    const box = bounds(geometry.positions)

    expect(box.maxY).toBeCloseTo(waist, 6)
    expect(box.minY).toBeCloseTo(hem, 6)
    expect(box.maxX).toBeCloseTo(maxX, 3)
    expect(box.minX).toBeCloseTo(-maxX, 3)
    expect(geometry.indices.length % 3).toBe(0)
    expect(Math.max(...geometry.indices)).toBeLessThan(geometry.positions.length / 3)
    expect(geometry.shade).toHaveLength(geometry.positions.length / 3)
    expect(geometry.influences).toHaveLength(geometry.positions.length / 3)
    for (const influences of geometry.influences) {
      expect(influences.reduce((sum, influence) => sum + influence.weight, 0)).toBeCloseTo(1, 6)
    }

    // Waist and hem vertices form complete horizontal loops, not the jagged
    // boundary produced by selecting body triangles above/below a threshold.
    const waistVertices = [...geometry.positions].filter((_, index) => index % 3 === 1 && Math.abs(geometry.positions[index] - waist) < 1e-6)
    const hemVertices = [...geometry.positions].filter((_, index) => index % 3 === 1 && Math.abs(geometry.positions[index] - hem) < 0.002)
    expect(waistVertices).toHaveLength(72)
    // Outer hems keep the exact length; inner openings curve upward into a
    // clean crotch notch instead of one straight skirt-like edge.
    expect(hemVertices.length).toBeGreaterThanOrEqual(2)
    expect(hemVertices.length).toBeLessThan(72)
  })

  it('keeps the male front flatter than the old body-following shell', () => {
    const geometry = buildShortsGeometry(false)
    let frontCentre = -Infinity
    for (let i = 0; i < geometry.positions.length; i += 3) {
      const x = geometry.positions[i]
      const y = geometry.positions[i + 1]
      const z = geometry.positions[i + 2]
      if (Math.abs(x) < 0.012 && y > 0.86 && y < 1.0) frontCentre = Math.max(frontCentre, z)
    }
    // Broad and flat, but still far enough forward to cover the body at the
    // waist/crotch instead of letting white triangles poke through.
    expect(frontCentre).toBeGreaterThan(0.128)
    expect(frontCentre).toBeLessThan(0.136)
  })
})
