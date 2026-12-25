// Single definition of the active catalogue: exercises with a validated
// sprite plus exercises with a reviewed 3D clip. Leaf module on purpose —
// exercises.js, the personalized plan and the database sync script all read
// the active set from here so the three copies can never drift apart again.
import { EXERCISE_SPRITE_EXERCISE_IDS } from './exercise-guide-assets.js'
import { EXERCISE_3D_IDS } from './exercise-3d-ids.js'

export const ACTIVE_EXERCISE_IDS = Object.freeze(
  [...new Set([...EXERCISE_SPRITE_EXERCISE_IDS, ...EXERCISE_3D_IDS])],
)
const ACTIVE_SET = new Set(ACTIVE_EXERCISE_IDS)
export const isActiveExerciseId = id => ACTIVE_SET.has(String(id || ''))
