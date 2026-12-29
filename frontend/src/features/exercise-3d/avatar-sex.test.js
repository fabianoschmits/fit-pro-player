import { describe, expect, it } from 'vitest'
import { avatarSexForState, normalizeAvatarSex, resolveAvatarSex } from './avatar-sex.js'

describe('avatar sex resolution', () => {
  it('uses the configured profile sex', () => {
    expect(resolveAvatarSex({ profileSex: 'female', body: 'male' })).toBe('female')
    expect(resolveAvatarSex({ profileSex: 'male', body: 'female' })).toBe('male')
  })

  it('lets an explicit person (student) win over the logged-in profile', () => {
    expect(resolveAvatarSex({ explicitSex: 'female', profileSex: 'male' })).toBe('female')
    expect(resolveAvatarSex({ explicitSex: 'male', profileSex: 'female' })).toBe('male')
    // Even over the professional's own body-diagram choice.
    expect(resolveAvatarSex({ explicitSex: 'male', profileSex: 'male', body: 'female', bodyDiagramChosen: true })).toBe('male')
  })

  it('follows the Settings body-diagram choice over the profile sex', () => {
    expect(resolveAvatarSex({ profileSex: 'male', body: 'female', bodyDiagramChosen: true })).toBe('female')
    expect(resolveAvatarSex({ profileSex: 'female', body: 'male', bodyDiagramChosen: true })).toBe('male')
    // Without the explicit choice, the profile sex still decides.
    expect(resolveAvatarSex({ profileSex: 'male', body: 'female', bodyDiagramChosen: false })).toBe('male')
  })

  it('falls back to the body-map preference, then male, without configuration', () => {
    expect(resolveAvatarSex({ body: 'female' })).toBe('female')
    expect(resolveAvatarSex({})).toBe('male')
    expect(resolveAvatarSex({ profileSex: '', body: '' })).toBe('male')
    expect(resolveAvatarSex({ explicitSex: 'unknown', profileSex: 'female' })).toBe('female')
    expect(normalizeAvatarSex('F')).toBeNull()
    expect(normalizeAvatarSex(undefined)).toBeNull()
  })

  it('resolves from app state and reacts to a configuration change', () => {
    const state = { body: 'male', profile: { sex: 'male' } }
    expect(avatarSexForState(state)).toBe('male')
    state.profile.sex = 'female'
    expect(avatarSexForState(state)).toBe('female')
    expect(avatarSexForState(state, 'male')).toBe('male')
    expect(avatarSexForState(null)).toBe('male')
    expect(avatarSexForState({ body: 'female', profile: {} })).toBe('female')
    // Settings diagram choice flips the model in-session, both ways.
    const chosen = { body: 'female', bodyDiagramChosen: true, profile: { sex: 'male' } }
    expect(avatarSexForState(chosen)).toBe('female')
    chosen.body = 'male'
    expect(avatarSexForState(chosen)).toBe('male')
    // A student context (no flag) keeps the student's model.
    expect(avatarSexForState({ body: 'female', profile: { sex: 'female' } })).toBe('female')
  })
})
