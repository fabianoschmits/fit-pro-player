import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { weeklyExerciseCatalog } from '../../lib/exercises.js'
import { DAYN, exCount } from '../../lib/format.js'
import { t } from '../../lib/i18n.js'
import ExerciseCard from './ExerciseCard.jsx'
import { avatarSexForState } from '../../features/exercise-3d/avatar-sex.js'
import { Button } from '../ui.jsx'

const catalog = weeklyExerciseCatalog([])
const week = [1, 2, 3, 4, 5, 6, 0]

function Exercises({ routine, avatarSex = undefined }) {
  return <div className="prescribed-exercises">
    {routine.ex.map((entry, index) => <ExerciseCard key={index} entry={entry} showPrescription exerciseCatalog={catalog} avatarSex={avatarSex} />)}
  </div>
}

function WorkoutDay({ day, routine, expanded, activeId, avatarSex = undefined }) {
  const [open, setOpen] = useState(expanded)
  const navigate = useNavigate()
  return <details className="prescribed-day" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>
      <span>{t(DAYN[day])}</span>
      <strong>{routine.name}</strong>
      <small>{exCount(routine.ex.length)}</small>
    </summary>
    {open && <>
      {activeId && <Button variant="tinted" icon="dumbbell" onClick={() => navigate('/plan/r/' + activeId)}>{t('Ver treino recebido')}</Button>}
      <Exercises routine={routine} avatarSex={avatarSex} />
    </>}
  </details>
}

// A workout opened from the library already has a selected day. Show its
// prescription immediately. A full delivery is grouped by scheduled day.
export default function TrainingPlanPreview({ state, initialRoutineId = null, activeWeek = undefined, avatarSex = undefined }) {
  const sex = avatarSexForState(state, avatarSex)
  const selected = state.routines.find(item => item.id === initialRoutineId)
  if (selected) return <Exercises routine={selected} avatarSex={sex} />
  const scheduled = week.filter(day => state.week[day])
  const rest = week.filter(day => !state.week[day])
  if (!scheduled.length) return <p className="fpp-empty-inline">{t('Nenhum treino programado.')}</p>
  return <div className="prescribed-week">
    {scheduled.map(day => {
      const routine = state.routines.find(item => item.id === state.week[day])
      return routine && <WorkoutDay key={day} day={day} routine={routine} expanded={scheduled.length === 1} activeId={activeWeek?.[day]} avatarSex={sex} />
    })}
    {rest.length > 0 && <p className="prescribed-rest">{t('Rest')}: {rest.map(day => t(DAYN[day])).join(', ')}</p>}
  </div>
}
