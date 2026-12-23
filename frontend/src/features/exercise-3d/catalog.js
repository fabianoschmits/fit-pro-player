// Pilot-only mapping. Every entry is an exact equipment/movement match checked in the
// 2026-12-23 audit. Do not add ambiguous substitutions here without human review.
export const EXERCISE_3D_COMMIT = '80680b74a694138bb78b3e05ccd2ad7b6cb7c073'
export const EXERCISE_3D_DATA_BASE = `/exercise-3d/${EXERCISE_3D_COMMIT.slice(0, 8)}`
export const EXERCISE_3D_PILOT_ENABLED = import.meta.env.VITE_PILOT_3D === '1'

const mistake = (id, region, label) => ({ id, region, label })
const muscle = (name, label, share) => ({ name, label, share })

export const EXERCISE_3D_PILOT = Object.freeze({
  '0025': {
    exerciseId: '0025', clipId: 'barbell-bench-press', spriteSlug: 'bench-press', className: 'exact',
    muscles: [muscle('Chest', 'Peito', 1), muscle('Front delts', 'Deltoide anterior', 0), muscle('Triceps', 'Tríceps', 0.429)],
    mistakes: [
      mistake('flare', 'elbow', 'Cotovelos'), mistake('wrist', 'wrist', 'Punhos'),
      mistake('shoulder', 'shoulder', 'Ombros'), mistake('chest', 'chest', 'Bounce no peito'),
      mistake('hips', 'hips', 'Quadril'), mistake('heels', 'heels', 'Calcanhares'),
    ],
  },
  '0043': {
    exerciseId: '0043', clipId: 'barbell-squat', spriteSlug: 'squat', className: 'exact',
    muscles: [muscle('Quads', 'Quadríceps', 1), muscle('Glutes', 'Glúteos', 0.429)],
    mistakes: [
      mistake('knee', 'knee', 'Joelhos'), mistake('range', 'range', 'Amplitude'),
      mistake('back', 'back', 'Tronco'), mistake('heel', 'heel', 'Calcanhares'),
    ],
  },
  '0198': {
    exerciseId: '0198', clipId: 'lat-pulldown', spriteSlug: 'lat-pulldown', className: 'exact',
    muscles: [
      muscle('Back', 'Costas', 1), muscle('Biceps', 'Bíceps', 0.107), muscle('Traps', 'Trapézio', 0.107),
      muscle('Shoulders', 'Ombros', 0.107), muscle('Core', 'Core', 0.107),
    ],
    mistakes: [
      mistake('back', 'back', 'Tronco'), mistake('shoulder', 'shoulder', 'Ombros'),
      mistake('tempo', 'tempo', 'Tempo'), mistake('neck', 'neck', 'Pescoço'),
    ],
  },
  '0032': {
    exerciseId: '0032', clipId: 'barbell-deadlift', spriteSlug: 'deadlift', className: 'exact',
    muscles: [muscle('Traps', 'Trapézio', 1), muscle('Core', 'Core', 1), muscle('Glutes', 'Glúteos', 0.857)],
    mistakes: [
      mistake('back', 'back', 'Costas'), mistake('tempo', 'tempo', 'Tempo'),
      mistake('wrist', 'wrist', 'Punhos'), mistake('back2', 'back2', 'Inclinar para trás'),
    ],
  },
  '0334': {
    exerciseId: '0334', clipId: 'dumbbell-lateral-raise', spriteSlug: 'lateral-raise', className: 'exact',
    muscles: [muscle('Shoulders', 'Ombros', 1)],
    mistakes: [
      mistake('back', 'back', 'Tronco'), mistake('wrist', 'wrist', 'Punhos'),
      mistake('elbow', 'elbow', 'Cotovelos'), mistake('shoulder', 'shoulder', 'Ombros'),
    ],
  },
})

export const EXERCISE_3D_PILOT_IDS = Object.freeze(Object.keys(EXERCISE_3D_PILOT))
export const exercise3dFor = exercise => EXERCISE_3D_PILOT[String(exercise?.id || exercise || '')] || null
export const hasExercise3d = exercise => EXERCISE_3D_PILOT_ENABLED && Boolean(exercise3dFor(exercise))
export const clampExercise3dSpeed = value => Math.min(2, Math.max(0.25, Number(value) || 1))
