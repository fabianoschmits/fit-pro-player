import ExerciseMuscleThumb from './ExerciseMuscleThumb.jsx'

// Collapsed exercise thumbnails are always the BodyMap silhouette with the
// stimulated muscles marked — the old exercise sprites are no longer used
// as thumbnails anywhere (library, pickers, cards, queue, history).
export default function ExerciseSpriteThumb({ ex }) {
  return <ExerciseMuscleThumb ex={ex} />
}
