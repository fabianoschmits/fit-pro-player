// Single source of truth for which 3D avatar executes an exercise.
//
// Precedence:
// 1. `explicitSex` — a surface representing another person (a professional
//    viewing a specific student whose sex is already loaded) always shows
//    that person's model.
// 2. The body-diagram choice made in Settings > Appearance
//    (`bodyDiagramChosen` + `body`): when the user explicitly picked the
//    male/female diagram there, the avatar follows that same choice. This
//    only changes which model is displayed; it never rewrites the
//    registered profile sex.
// 3. The configured profile sex (profile.sex, onboarding / Personal data).
// 4. The body-map preference, then the male model (previous behaviour for
//    accounts that never chose).
// Sex is never inferred from name or photo.
export function normalizeAvatarSex(value) {
  return value === 'female' ? 'female' : value === 'male' ? 'male' : null
}

export function resolveAvatarSex({ explicitSex = null, profileSex = null, body = null, bodyDiagramChosen = false } = {}) {
  return normalizeAvatarSex(explicitSex)
    || (bodyDiagramChosen ? normalizeAvatarSex(body) : null)
    || normalizeAvatarSex(profileSex)
    || (body === 'female' ? 'female' : 'male')
}

// Resolve from an app state object (the logged-in user's S, or a
// professional editor context whose profile/body are the student's — that
// context carries no bodyDiagramChosen flag, so the student's profile sex
// decides, and an explicit student sex passed by the surface wins anyway).
export function avatarSexForState(state, explicitSex = null) {
  return resolveAvatarSex({
    explicitSex,
    profileSex: state?.profile?.sex,
    body: state?.body,
    bodyDiagramChosen: state?.bodyDiagramChosen === true,
  })
}
