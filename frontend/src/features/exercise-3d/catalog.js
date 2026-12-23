// Execution-only 3D mapping requested for the first production rollout. Each
// FPP exercise was matched by equipment, position, grip, trajectory and
// bilateral/unilateral execution, not by name alone.
export const EXERCISE_3D_COMMIT = '80680b74a694138bb78b3e05ccd2ad7b6cb7c073'
export const EXERCISE_3D_DATA_BASE = `/exercise-3d/${EXERCISE_3D_COMMIT.slice(0, 8)}`

const muscle = (name, label, share) => ({ name, label, share })

export const EXERCISE_3D_EXECUTION = Object.freeze({
  // Supino com barra -> barbell bench press.
  '0025': {
    exerciseId: '0025', clipId: 'barbell-bench-press', className: 'exact',
    muscles: [muscle('Chest', 'Peito', 1), muscle('Front delts', 'Deltoide anterior', 0), muscle('Triceps', 'Tríceps', 0.429)],
  },
  // Desenvolvimento de ombros sentado com halteres -> dumbbell seated overhead press.
  '0405': {
    exerciseId: '0405', clipId: 'dumbbell-seated-overhead-press', className: 'exact',
    muscles: [muscle('Shoulders', 'Ombros', 1), muscle('Triceps', 'Tríceps', 0.429)],
  },
  // Supino inclinado com barra -> barbell incline bench press. The clip uses an
  // incline rack; its visual bench angle is a little lower than the 45 degrees
  // described in the FPP instructions, so this is classified as close.
  '0047': {
    exerciseId: '0047', clipId: 'barbell-incline-bench-press', className: 'close',
    muscles: [muscle('Chest', 'Peito', 1), muscle('Front delts', 'Deltoide anterior', 0.214), muscle('Triceps', 'Tríceps', 0.214)],
  },
  // Elevação lateral com halteres -> dumbbell lateral raise.
  '0334': {
    exerciseId: '0334', clipId: 'dumbbell-lateral-raise', className: 'exact',
    muscles: [muscle('Shoulders', 'Ombros', 1)],
  },
  // Tríceps na polia no cabo (barra reta) -> cable bar pushdown.
  '0201': {
    exerciseId: '0201', clipId: 'cable-bar-pushdown', className: 'exact',
    muscles: [muscle('Triceps', 'Tríceps', 1)],
  },
  // Crucifixo em pé no cabo -> cable pec fly: standing, handles at chest
  // height, slight elbow bend and arms brought together in front of the chest.
  '0227': {
    exerciseId: '0227', clipId: 'cable-pec-fly', className: 'exact',
    muscles: [muscle('Chest', 'Peito', 1)],
  },
  // Corrida parado bicicleta versão 3 is one FPP exercise (stationary bike
  // run v. 3). Indoor cycling/spin is the closest seated-pedalling execution;
  // assault-bike was rejected because its moving arms change the exercise.
  '2138': {
    exerciseId: '2138', clipId: 'indoor-cycling-spin', className: 'close',
    muscles: [
      muscle('Quads', 'Quadríceps', 1), muscle('Glutes', 'Glúteos', 0.143),
      muscle('Hamstrings', 'Posteriores', 0.143), muscle('Calves', 'Panturrilhas', 0.143),
    ],
  },
})

export const EXERCISE_3D_EXECUTION_IDS = Object.freeze(Object.keys(EXERCISE_3D_EXECUTION))
export const exercise3dFor = exercise => EXERCISE_3D_EXECUTION[String(exercise?.id || exercise || '')] || null
export const hasExercise3d = exercise => Boolean(exercise3dFor(exercise))
