import { exerciseGuideAsset } from '../lib/exercise-guide-assets.js'
import { hasExercise3d } from '../features/exercise-3d/catalog.js'
import ExerciseMedia3D from '../features/exercise-3d/ExerciseMedia3D.jsx'
import ExerciseMuscleThumb from './ExerciseMuscleThumb.jsx'

const frames = import.meta.glob('../assets/exercise-sprites/*/frame-1.webp', { eager: true, query: '?url', import: 'default' })

function SpriteThumb({ ex }) {
  const guide = exerciseGuideAsset(ex)
  const src = guide && frames[`../assets/exercise-sprites/${guide.slug}/frame-1.webp`]
  return src ? <span className="thumb exercise-sprite-thumb" aria-hidden="true"><img src={src} alt="" loading="lazy" decoding="async" /></span> : <ExerciseMuscleThumb ex={ex} />
}

// Every list/card thumbnail for a mapped exercise is the fixed-camera 3D
// avatar executing in loop. The 30 sprite-only exercises keep their sprite;
// a mapped exercise only falls back to it on a real 3D load/WebGL failure.
export default function ExerciseSpriteThumb({ ex }) {
  if (!hasExercise3d(ex)) return <SpriteThumb ex={ex} />
  return (
    <span className="thumb exercise-3d-thumb" aria-hidden="true">
      <ExerciseMedia3D ex={ex} mode="fixed" variant="thumb" decorative fallback={<SpriteThumb ex={ex} />} />
    </span>
  )
}
