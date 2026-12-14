import { describe, expect, it } from 'vitest'
import { professionalExecutionDurationMs, professionalExecutionHasRecordedDuration, professionalExecutionExercises } from './professional-execution-display.js'

describe('professional execution display data', () => {
  it.each([0, 90_000])('prioritizes recorded duration %s over elapsed wall-clock intervals', durationMs => {
    expect(professionalExecutionHasRecordedDuration({payload:{durationMs}})).toBe(true)
    expect(professionalExecutionDurationMs({payload:{durationMs,start:1000,end:600_000},startedAt:'2026-10-28T10:00:00Z',completedAt:'2026-10-28T11:00:00Z'})).toBe(durationMs)
  })
  it.each([null, undefined, -1, NaN, Infinity, '90000'])('estimates legacy duration when recorded duration is invalid: %s', durationMs => {
    expect(professionalExecutionHasRecordedDuration({payload:{durationMs}})).toBe(false)
    expect(professionalExecutionDurationMs({payload:{durationMs,start:1000,end:91_000}})).toBe(90_000)
  })
  it('uses legacy payload times before execution timestamp fallback', () => {
    expect(professionalExecutionDurationMs({ payload: { start: 1000, end: 91_000 }, startedAt: '2026-10-28T10:00:00Z', completedAt: '2026-10-28T10:30:00Z' })).toBe(90_000)
  })
  it('falls back to execution timestamps when the payload interval is missing or invalid', () => {
    expect(professionalExecutionDurationMs({ payload: {}, startedAt: '2026-10-28T10:00:00Z', completedAt: '2026-10-28T10:30:00Z' })).toBe(1_800_000)
    expect(professionalExecutionDurationMs({ payload: { start: 'bad', end: 0 }, startedAt: '2026-10-28T10:00:00Z', completedAt: '2026-10-28T10:05:00Z' })).toBe(300_000)
  })
  it('omits duration for missing or reversed timestamps', () => {
    expect(professionalExecutionDurationMs({ payload: {}, startedAt: '2026-10-28T10:30:00Z', completedAt: '2026-10-28T10:00:00Z' })).toBeNull()
    expect(professionalExecutionDurationMs({ payload: { start: 'invalid', end: 0 }, startedAt: null, completedAt: null })).toBeNull()
  })
  it('summarizes distinct actual exercise names without inventing missing items', () => {
    expect(professionalExecutionExercises({ payload: { entries: [{ id: '0025' }, { id: '0025' }, { id: null }] } })).toEqual(['Supino com barra'])
    expect(professionalExecutionExercises({ payload: {} })).toEqual([])
  })
})
