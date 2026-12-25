// Single source of truth for which 3D avatar executes an exercise.
//
// The avatar follows the sex configured in the person's profile
// (profile.sex: 'male' | 'female', set in onboarding / Personal data and
// synced with the account). When a surface explicitly represents another
// person (a professional viewing a specific student whose sex is already
// loaded), that person's sex is passed as `explicitSex` and wins. Without a
// configured sex we keep the previous behaviour: the body-map preference,
// then the male model. Sex is never inferred from name or photo.
export function normalizeAvatarSex(value) {
  return value === 'female' ? 'female' : value === 'male' ? 'male' : null
}

export function resolveAvatarSex({ explicitSex = null, profileSex = null, body = null } = {}) {
  return normalizeAvatarSex(explicitSex)
    || normalizeAvatarSex(profileSex)
    || (body === 'female' ? 'female' : 'male')
}

// Resolve from an app state object (the logged-in user's S, or a
// professional editor context whose profile is the student's).
export function avatarSexForState(state, explicitSex = null) {
  return resolveAvatarSex({
    explicitSex,
    profileSex: state?.profile?.sex,
    body: state?.body,
  })
}
