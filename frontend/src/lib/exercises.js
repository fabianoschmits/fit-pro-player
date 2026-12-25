import { EXDB as DATASET_EXERCISES } from './exercises-data.js'
import PT_EXERCISE_NAMES from '../generated/pt-exercise-names.js'
import { dateLocale, getLang, t } from './i18n-core.js'
import { EXERCISE_SPRITE_POPULARITY_IDS } from './exercise-guide-assets.js'
import { ACTIVE_EXERCISE_IDS } from './exercise-catalogue.js'
import { EXTRA_EXERCISES, PT_NAME_OVERRIDES } from './exercises-overlay.js'

// Complete source dataset plus the catalogue-expansion overlay (exercises
// created from the 3D project). The full list stays available to resolve old
// plans and workout history; new catalogue selections expose only exercises
// with a checked sprite or a reviewed 3D clip (exercise-catalogue.js).
const SOURCE_EXERCISES = [...DATASET_EXERCISES, ...EXTRA_EXERCISES]
const ACTIVE_IDS = new Set(ACTIVE_EXERCISE_IDS)
// Key expansion exercises rank right after the sprite popularity list so
// staples (face pull, plank, chin-up) do not bury under dataset order.
const EXPANSION_POPULARITY_IDS = ['90077', '90157', '1326', '0599', '0602', '2141', '90108', '0410', '0227']
const POPULARITY_RANK = new Map(
  [...EXERCISE_SPRITE_POPULARITY_IDS, ...EXPANSION_POPULARITY_IDS].map((id, index) => [id, index]),
)

// Every active exercise has a validated sprite or a reviewed 3D clip.
// Popularity determines the initial order.
export const EXDB = SOURCE_EXERCISES
  .filter(exercise => ACTIVE_IDS.has(exercise.id))
  .sort((a, b) => (POPULARITY_RANK.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
    (POPULARITY_RANK.get(b.id) ?? Number.MAX_SAFE_INTEGER))
export const PENDING_EXERCISE_COUNT = SOURCE_EXERCISES.length - EXDB.length

// Both roles use the same validated catalogue. Source-only rows remain historical data.
export const PROFESSIONAL_EXERCISES = EXDB
export const isAvailableExercise = id => ACTIVE_IDS.has(String(id || ''))
export const isPendingExercise = id => Boolean(EXIDX[id] && !EXIDX[id].custom && !isAvailableExercise(id))
export const UNAVAILABLE_EXERCISE_MESSAGE = 'This workout contains exercises without animations. Replace them with exercises from the catalogue.'

// The generated dataset already supplies secondary muscles for most exercises. Keep the
// handful of conservative catalogue additions that are useful to the muscle map here so a
// dataset refresh does not erase them. Values follow the dataset's existing alias vocabulary.
const SECONDARY_ADDITIONS = {
  '0027': ['rear deltoids'], // barbell bent over row
  '0293': ['rear deltoids'], // dumbbell bent over row
  '0499': ['rear deltoids'], // inverted row
  '0861': ['rear deltoids'], // cable seated row
}

// Secondary muscles for an exercise, with the small conservative additions applied as an
// overlay. The raw dataset is never mutated - consumers that want the pristine catalogue
// (export, print, import) keep reading EXDB untouched, while the muscle map sees the
// enriched list. Values follow the dataset's existing alias vocabulary.
export const smOf = ex => {
  const base = Array.isArray(ex?.sm) ? ex.sm : (ex?.sm ? [ex.sm] : [])
  return [...new Set([...base, ...(SECONDARY_ADDITIONS[ex?.id] || [])])]
}

export const EXIDX = {}
// Historical entries may refer to exercises that are temporarily hidden from the catalogue.
// Indexing the source list preserves those records without offering them in new selections.
SOURCE_EXERCISES.forEach(e => { EXIDX[e.id] = e })
export const BODYPARTS = [...new Set(EXDB.map(e => e.bp))].sort()

// Equipment options present in a given list of exercises, most common first (issue #6).
// Deriving them from the *already filtered* list keeps the chip row short and means
// every body-part × equipment combination on screen has results behind it.
export function equipmentOf(list) {
  const c = {}
  list.forEach(e => { if (e.eq) c[e.eq] = (c[e.eq] || 0) + 1 })
  return Object.keys(c).sort((a, b) => c[b] - c[a] || (a < b ? -1 : 1))
}

// Custom (user-created) exercises live in synced state S.customEx (issue #11) and are
// merged into the id index here so every EXIDX[id] lookup keeps working unchanged.
let customIds = []
export function registerCustom(list) {
  customIds.forEach(id => delete EXIDX[id])
  customIds = (list || []).map(e => e.id)
  ;(list || []).forEach(e => { EXIDX[e.id] = e })
}
// Full searchable catalogue — customs first so your own exercises are easy to find.
export const allExercises = st => [...(st.customEx || []), ...EXDB]

// Account reports must not inherit registerCustom's mutable compatibility overlay.
export const weeklyExerciseCatalog = customEx => new Map([
  ...SOURCE_EXERCISES.map(exercise => [exercise.id, exercise]),
  ...(customEx || []).map(exercise => [exercise.id, exercise]),
])

// Catalogue names are localized independently of user-created exercise names. Keeping the
// English name searchable lets a Brazilian user find an exercise by either term.
export const exerciseName = ex => {
  const sourceName = ex?.n || t('Unknown exercise')
  const name = (getLang() === 'pt' && (PT_NAME_OVERRIDES[ex?.id] || PT_EXERCISE_NAMES[ex?.id])) || (ex?.custom ? sourceName : t(sourceName))
  if (ex?.custom) return name
  const locale = dateLocale()
  return name ? name[0].toLocaleUpperCase(locale) + name.slice(1) : name
}
export const exerciseSearchText = ex => [
  exerciseName(ex), ex?.n, t(ex?.bp || ''), t(ex?.tg || ''), t(ex?.eq || ''), ex?.desc,
].filter(Boolean).join(' ').toLocaleLowerCase(dateLocale())


// Cardio exercises log time + speed instead of weight × reps.
export const isCardio = idOrEx => (typeof idOrEx === 'string' ? EXIDX[idOrEx] : idOrEx)?.bp === 'cardio'

// Exercises the dataset already knows carry no external load (issue #32) — a quarter of the
// catalogue. This seeds the `bw` flag on a fresh config so a push-up never asks for a weight
// nobody was going to enter. It is only the default: the flag lives on the config, so a dip
// done with a belt can turn it off and a custom exercise can turn it on.
export const isBodyweightEq = idOrEx =>
  (typeof idOrEx === 'string' ? EXIDX[idOrEx] : idOrEx)?.eq === 'body weight'

// An id that resolves to nothing — a plan file built against a different exercise dataset,
// a custom exercise deleted on another device before the sync arrived — still has to
// render. A placeholder keeps it visible (and removable) instead of taking the whole view
// down on the first `ex.n`.
export const exOr = id => EXIDX[id] ||
  { id, n: t('Unknown exercise'), bp: '', tg: '', eq: '', sm: [], st: [], missing: true }
