import {t} from '../lib/i18n.js'
import { useState } from 'react'
import WorkoutMinutesSelector from './WorkoutMinutesSelector.jsx'
import { Button } from './ui.jsx'
import { isValidWorkoutMinutes } from '../lib/profile.js'

export default function WorkoutDurationSheet({ preferredMinutes, initialMinutes = preferredMinutes, onConfirm, close }) {
  const [minutes, setMinutes] = useState(initialMinutes)
  return <>
    <h3>Quanto tempo vai treinar hoje?</h3>
    <p className="muted small">Seu tempo habitual: {preferredMinutes} {t("min")}</p>
    <WorkoutMinutesSelector value={minutes} onChange={setMinutes} preferredMinutes={preferredMinutes} />
    <Button variant="primary" disabled={!isValidWorkoutMinutes(minutes)} onAction={() => onConfirm(Number(minutes))} onSuccess={close}>Confirmar duração</Button>
  </>
}
