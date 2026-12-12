import { describe, expect, it } from 'vitest'
import { fmtHistoryDate, fmtTrainingVolume, fmtDur, workoutDuration, durPart } from './format.js'

describe('history presentation', () => {
  it('shows recorded seconds and keeps an unknown clock distinct from zero', () => {
    expect(fmtDur(35000)).toBe('35 s')
    expect(fmtDur(0)).toBe('0 s')
    expect(fmtDur(null)).toBe('—')
    expect(workoutDuration({ entries: [] })).toBeNull()
    expect(workoutDuration({ durationMs: 0 })).toBe(0)
    expect(workoutDuration({ start: 1000, end: 36000 })).toBe(35000)
    expect(durPart(35000)).toEqual(['35 s'])
    expect(durPart(null)).toEqual([])
  })
  it('spells out the weekday without the Portuguese feira suffix', () => {
    expect(fmtHistoryDate('2026-10-21')).toBe('Quarta, 21 de out.')
  })

  it('labels total load and expresses large totals in tonnes', () => {
    expect(fmtTrainingVolume(14466, 'kg')).toBe('Volume: 14,5 t')
    expect(fmtTrainingVolume(850, 'kg')).toBe('Volume: 850 kg')
  })
})
