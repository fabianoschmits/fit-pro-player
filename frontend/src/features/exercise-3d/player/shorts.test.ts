import { describe, expect, it } from 'vitest'
import { GYM_SHORTS } from './shorts'

describe('restored gym shorts', () => {
  it('keeps the previous body-shell material values', () => {
    expect(GYM_SHORTS).toEqual({
      style: 'body-shell',
      female: 0x7d848d,
      male: 0x767e87,
      band: 0x4b5158,
      bandStrength: 0.72,
      roughness: 0.9,
    })
  })
})
