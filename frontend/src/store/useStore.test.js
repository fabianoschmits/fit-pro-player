// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { DEF, hasData, normalizeState, useStore } from './useStore.js'
import { starterRoutines, readyMadeRoutines } from '../lib/starter.js'

describe('state migration for first-run profiles', () => {
  it.each([
    { name: 'Ana', goal: 'build_muscle', experience: 'beginner', startWeight: 70 },
    { name: 'Profissional Ana' },
  ])('preserves an existing completed account without requiring optional training data: $name', profile => {
    const restored = normalizeState({ ...DEF, onboardingDone: true, onboardingVersion: 0, profile })
    expect(restored.onboardingDone).toBe(true)
    expect(restored.profile.name).toBe(profile.name)
    expect(restored.profile.birthDate).toBe('')
    expect(restored.profile.heightCm).toBeNull()
  })

  it('honours a saved body diagram that differs from the profile sex as the explicit Settings choice', () => {
    expect(normalizeState({ body: 'female', profile: { sex: 'male' } }).bodyDiagramChosen).toBe(true)
    expect(normalizeState({ body: 'male', profile: { sex: 'female' } }).bodyDiagramChosen).toBe(true)
    expect(normalizeState({ body: 'female', profile: { sex: 'female' } }).bodyDiagramChosen).toBe(false)
    expect(normalizeState({ body: 'female', bodyDiagramChosen: true, profile: { sex: 'female' } }).bodyDiagramChosen).toBe(true)
    expect(normalizeState({}).bodyDiagramChosen).toBe(false)
  })

  it('recovers a saved profile completion when the old boolean flag is missing', () => {
    const restored = normalizeState({ profile: { name: 'Ana', completedAt: '2026-11-13T10:00:00.000Z' } })
    expect(restored.onboardingDone).toBe(true)
    expect(restored.profile.completedAt).toBe('2026-11-13T10:00:00.000Z')
  })

  it('recovers an established legacy training profile whose completion marker was lost', () => {
    const restored = normalizeState({ profile: { name: 'Ana', goal: 'build_muscle', experience: 'beginner', startWeight: 70 }, onboardingDone: false })
    expect(restored.onboardingDone).toBe(true)
    expect(restored.profile.birthDate).toBe('')
    expect(restored.profile.heightCm).toBeNull()
    expect(normalizeState({ ...restored, onboardingDone: false }).onboardingDone).toBe(true)
  })

  it('preserves a completed coaching setup without invented training measurements', () => {
    const restored = normalizeState({
      ...DEF, onboardingDone: true, onboardingVersion: 1,
      profile: { ...DEF.profile, name: 'Ana', completedAt: 1234 },
    })
    expect(restored.onboardingDone).toBe(true)
    expect(restored.profile.birthDate).toBe('')
    expect(restored.profile.heightCm).toBeNull()
    expect(restored.profile.completedAt).toBe(1234)
  })

  it('keeps an unfinished journey unfinished even when it carries the new version', () => {
    const restored = normalizeState({ ...DEF, onboardingDone: false, onboardingVersion: 1 })
    expect(restored.onboardingDone).toBe(false)
  })

  it('seeds ready-made routines without treating a fresh install as user data', () => {
    const state = normalizeState(DEF)
    expect(state.onboardingDone).toBe(false)
    expect(state.routines.map(routine => routine.starterKey)).toEqual(readyMadeRoutines(DEF).map(routine => routine.starterKey))
    expect(state.week).toEqual({})
    expect(hasData(state)).toBe(false)
  })

  it('does not send an older untouched starter plan past the new wizard', () => {
    const routines = starterRoutines({ bodyweight: [] })
    const state = normalizeState({
      routines,
      week: { 1: routines[0].id, 3: routines[1].id, 5: routines[2].id },
      workouts: [], bodyweight: [], customEx: [],
    })
    expect(state.onboardingDone).toBe(false)
    expect(hasData(state)).toBe(false)
  })

  it('preserves legacy mass data that has no canonical schema marker', () => {
    const state = normalizeState({
      unit: 'lb', body: 'female', routines: [], week: {}, dayPlan: {}, customEx: [],
      bodyweight: [{ d: '2026-08-01', w: 68, t: 1 }],
      workouts: [{ id: 'w1', d: '2026-08-02', entries: [] }],
      exWeights: { '0025': 60 },
    })
    expect(state.onboardingDone).toBe(false)
    expect(state.stateSchemaVersion).toBe(2)
    expect(state.massUnit).toBe('kg')
    expect(state.displayUnit).toBe('lb')
    expect(state.bodyweight[0].w).toBe(68)
    expect(state.workouts[0].id).toBe('w1')
    expect(state.exWeights).toEqual({ '0025': 60 })
  })

  it('keeps canonical kg values unchanged when the display preference changes', () => {
    const original = normalizeState({
      ...DEF,
      displayUnit: 'kg',
      bodyweight: [{ d: '2026-08-01', w: 83.275, t: 1 }],
      workouts: [{ id: 'w1', d: '2026-08-02', entries: [{ id: '0025', sets: [{ w: 72.5, r: 5, done: true }] }] }],
    })
    const changed = normalizeState({ ...original, displayUnit: 'lb' })
    expect(changed.bodyweight[0].w).toBe(83.275)
    expect(changed.workouts[0].entries[0].sets[0].w).toBe(72.5)
  })

  it('keeps the personal profile and plan mode through JSON backup restoration', () => {
    const original = normalizeState({
      ...DEF,
      onboardingDone: true,
      planMode: 'daily',
      profile: { name: 'Ana', avatarId: 'avatar-42', birthDate: '1990-09-09', sex: 'female', heightCm: 167, startWeight: 71, goal: 'lose_weight', experience: 'intermediate' },
    })
    const restored = normalizeState(JSON.parse(JSON.stringify(original)))
    expect(restored.planMode).toBe('daily')
    expect(restored.profile).toMatchObject({
      name: 'Ana', avatarId: 'avatar-42', birthDate: '1990-09-09', sex: 'female', heightCm: 167,
      startWeight: 71, goal: 'lose_weight', experience: 'intermediate',
    })
  })

  it('updates the profile weight from the latest weigh-in when restoring saved data', () => {
    const restored = normalizeState({
      ...DEF,
      onboardingDone: true,
      profile: { name: 'Ana', birthDate: '1990-09-09', heightCm: 167, startWeight: 71, goal: 'lose_weight', experience: 'intermediate' },
      bodyweight: [{ d: '2026-09-08', w: 72.4, t: 1 }, { d: '2026-09-09', w: 72.1, t: 2 }],
    })

    expect(restored.profile.startWeight).toBe(72.1)
  })

  it('normalizes body progress records while restoring a backup', () => {
    const restored = normalizeState({
      ...DEF,
      bodyMeasurements: [
        { date: '2026-09-08', values: { chest: 101 } },
        { date: '2026-09-12', values: { waist: 88 } },
      ],
      bodyMeasurementGoals: { chest: 105, unknown: 10 },
    })

    expect(restored.bodyMeasurements).toHaveLength(2)
    expect(restored.bodyMeasurements.map(row => row.values)).toEqual(expect.arrayContaining([{ chest: 101 }, { waist: 88 }]))
    expect(new Set(restored.bodyMeasurements.map(row => row.id)).size).toBe(2)
    expect(restored.bodyMeasurementGoals).toEqual({ chest: 105 })
  })
})

describe('pending account domain writes', () => {
  it('retains a first weigh-in and its unsent body marker after reopening the account', async () => {
    const accountId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
    localStorage.clear()
    await useStore.getState().activateLocalScope(accountId)
    useStore.getState().update(state => {
      state.profile.startWeight = 78.4
      state.bodyweight.push({ d: '2026-10-20', w: 78.4, t: 1 })
    })
    expect(useStore.getState().S._pendingSync).toMatchObject({ body: true, preferences: true })

    await useStore.getState().activateLocalScope(null)
    await useStore.getState().activateLocalScope(accountId)
    expect(useStore.getState().S.bodyweight[0].w).toBe(78.4)
    expect(useStore.getState().S._pendingSync.body).toBe(true)
  })
})
