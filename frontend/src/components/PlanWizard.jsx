import { trackInsight } from '../lib/insights-client.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useStore } from '../store/useStore.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { useUI } from '../store/useUI.js'
import { DAYN, DAYS, exCount, todayISO } from '../lib/format.js'
import { t } from '../lib/i18n.js'
import { isStarterRoutine, routineName } from '../lib/starter.js'
import {
  EXPERIENCE_LABELS, EXPERIENCE_LEVELS, PROFILE_GOAL_LABELS, PROFILE_GOALS,
  currentProfileWeight,
  decimalNumber, defaultBirthDate, formatPersonName, heightCmFromText, heightInput,
  heightText, normalizeProfile, isValidWorkoutMinutes, weightInput, weightText,
} from '../lib/profile.js'
import { applyPersonalizedPlan, personalizedRoutineSpecs, isManagedPersonalizedRoutine, personalizedRestSeconds } from '../lib/personalized-plan.js'
import { confirmWorkoutDurationRefit } from '../sheets.jsx'
import WorkoutMinutesSelector from './WorkoutMinutesSelector.jsx'
import { estimateWorkoutDuration } from '../lib/workout-duration.js'
import BodyMap from './BodyMap.jsx'
import DateWheelPicker from './DateWheelPicker.jsx'
import AvatarPicker from './AvatarPicker.jsx'
import Icon from './Icon.jsx'
import RoutineMuscleThumb from './RoutineMuscleThumb.jsx'
import { Button, Segmented, TextField } from './ui.jsx'

import { fromDisplayMass, toDisplayMass } from '../lib/mass.js'

const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0]
const DEFAULT_DAYS = [1, 3, 5]
function Choice({ selected = undefined, icon = undefined, title, copy = undefined, onClick = undefined }) {
  return <button type="button" className={'wizard-choice' + (selected ? ' on' : '')} aria-pressed={selected} onClick={onClick}>
    <span className="wizard-choice-icon"><Icon name={icon} /></span>
    <span className="wizard-choice-copy"><strong>{title}</strong>{copy && <small>{copy}</small>}</span>
    <span className="wizard-choice-check"><Icon name={selected ? 'checkCircle' : 'chevronRight'} /></span>
  </button>
}

export default function PlanWizard({ editing = false, onCancel = undefined, onDone = undefined }) {
  const journey = useRef(crypto.randomUUID())
  const observed = useRef(new Set())
  const emit = (name, step, outcome = undefined) => {
    if (!editing) trackInsight(name, { flow: 'onboarding', journey_id: journey.current, step, outcome })
  }
  const auth = useAuth()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const setProfilePreview = useUI(s => s.setProfilePreview)
  const reduceMotion = useReducedMotion()
  const profile = normalizeProfile(S.profile, S.body)
  const lastWeight = currentProfileWeight(S)
  const scheduled = WEEK_DAYS.filter(day => S.week?.[day] && S.routines.some(r => r.id === S.week[day]))
  const [step, setStep] = useState(0)
  const stepNames = ['personal','avatar','body','measurements','goal','style','days']
  useEffect(() => {
    if (editing || observed.current.has(step)) return
    observed.current.add(step)
    if (step === 0) trackInsight('onboarding_started', { flow:'onboarding',step:'personal',journey_id:journey.current })
    trackInsight('onboarding_step_viewed', { flow:'onboarding',step:['personal','avatar','body','measurements','goal','style','days'][step],journey_id:journey.current })
  }, [step,editing])
  const [direction, setDirection] = useState(1)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState(() => ({
    name: formatPersonName(profile.name || auth.user?.displayName || ''),
    avatarId: profile.avatarId,
    birthDate: profile.birthDate || defaultBirthDate(),
    sex: profile.sex || (S.body === 'female' ? 'female' : 'male'),
    height: heightText(profile.heightCm),
    startWeight: weightText(toDisplayMass(lastWeight || profile.startWeight, S.displayUnit || 'kg')),
    targetWeight: weightText(toDisplayMass(S.targetW, S.displayUnit || 'kg')),
    goal: profile.goal || '',
    experience: profile.experience || '',
    preferredWorkoutMinutes: profile.preferredWorkoutMinutes,
    unit: S.displayUnit === 'lb' ? 'lb' : 'kg',
    planMode: S.planMode === 'daily' ? 'daily' : 'weekly',
  }))
  const [days, setDays] = useState(scheduled.length ? scheduled : DEFAULT_DAYS)
  const [dailyRoutineKey, setDailyRoutineKey] = useState(() => {
    const value = S.dayPlan?.[todayISO()]
    const routine = S.routines.find(r => r.id === value)
    return routine?.personalizedKey || routine?.starterKey || (routine ? `custom:${routine.id}` : '')
  })

  const previewRoutines = useMemo(() => {
    const startWeight = fromDisplayMass(decimalNumber(draft.startWeight), draft.unit)
    const generated = personalizedRoutineSpecs({
      goal: draft.goal, experience: draft.experience, startWeight, preferredWorkoutMinutes: draft.preferredWorkoutMinutes,
    }, draft.planMode === 'daily' ? 7 : Math.max(1, days.length), {
      daily: draft.planMode === 'daily', state: S,
    }).map(routine => ({ ...routine, id: `plan:${routine.personalizedKey}`, name: routine.starterKey }))
    if (draft.planMode !== 'daily') return generated
    const custom = S.routines.filter(routine => !routine.planGenerated && !isStarterRoutine(routine))
    return [...generated, ...custom]
  }, [S, days.length, draft.experience, draft.goal, draft.planMode, draft.startWeight, draft.unit, draft.preferredWorkoutMinutes])

  const set = patch => setDraft(current => ({ ...current, ...patch }))
  const switchUnit = unit => setDraft(current => {
    if (unit === current.unit) return current
    const convert = text => {
      const value = decimalNumber(text)
      if (!value) return text
      return weightText(toDisplayMass(fromDisplayMass(value, current.unit), unit))
    }
    return { ...current, unit, startWeight: convert(current.startWeight), targetWeight: convert(current.targetWeight) }
  })
  const toggleDay = day => setDays(current => current.includes(day) ? current.filter(d => d !== day) : [...current, day])
  const maxDate = todayISO()
  const total = 7

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [step])

  useEffect(() => {
    if (!editing) return
    setProfilePreview(step === 1 ? { avatarId: draft.avatarId } : null)
    return () => setProfilePreview(null)
  }, [draft.avatarId, editing, setProfilePreview, step])

  const validate = () => {
    if (step === 0 && draft.name.trim().length < 2) return t('Enter your name to continue.')
    if (step === 2 && (!draft.birthDate || draft.birthDate < '1900-01-01' || draft.birthDate > maxDate)) return t('Enter a valid date of birth.')
    const heightCm = heightCmFromText(draft.height)
    const startWeight = decimalNumber(draft.startWeight)
    if (step === 3 && (!heightCm || heightCm < 100 || heightCm > 250 || !startWeight)) return t('Enter valid measurements to continue.')
    if (step === 4 && (!draft.goal || !draft.experience)) return t('Choose a goal and experience level.')
    if (step >= 5 && !isValidWorkoutMinutes(draft.preferredWorkoutMinutes)) return 'Escolha de 15 a 180 minutos, em intervalos de 5.'
    if (step === 5 && !draft.planMode) return t('Choose how you want to plan your workouts.')
    if (step === 6 && draft.planMode === 'weekly' && !days.length) return t('Choose at least one training day.')
    if (step === 6 && draft.planMode === 'daily' && !dailyRoutineKey) return t("Choose today's workout.")
    return ''
  }

  const go = next => {
    const message = next > step ? validate() : ''
    if (message) { emit('onboarding_validation_failed', stepNames[step], 'invalid'); setError(message); return }
    if (next > step) emit('onboarding_step_completed', stepNames[step])
    setError('')
    setDirection(next > step ? 1 : -1)
    setStep(next)
  }

  const applySchedule = (state, ready, regenerated) => {
    if (draft.planMode === 'weekly') {
      WEEK_DAYS.filter(day => !days.includes(day)).forEach(day => { delete state.week[day] })
      WEEK_DAYS.filter(day => days.includes(day)).forEach((day, index) => {
        const current = state.week[day]
        const currentRoutine = state.routines.find(r => r.id === current)
        if (!editing || !currentRoutine || (regenerated && isManagedPersonalizedRoutine(currentRoutine) && state.active?.routineId !== current)) state.week[day] = ready[index % ready.length]?.id
      })
    } else if (dailyRoutineKey) {
      const customId = dailyRoutineKey.startsWith('custom:') ? dailyRoutineKey.slice(7) : ''
      const chosen = state.routines.find(routine => routine.id === customId)
        || ready.find(routine => routine.personalizedKey === dailyRoutineKey || routine.starterKey === dailyRoutineKey)
      if (chosen) state.dayPlan[todayISO()] = chosen.id
    }
  }

  // Keep the existing profile-change generation behind the same affirmative
  // choice when duration changes too (the new split may use different keys).
  const refitEditedPlan = state => {
    const ready = applyPersonalizedPlan(state, state.profile, draft.planMode === 'daily' ? 7 : days.length, { daily: draft.planMode === 'daily' })
    applySchedule(state, ready, true)
    return ready
  }

  const finish = () => {
    const message = validate()
    if (message) { emit('onboarding_validation_failed',stepNames[step],'invalid'); setError(message); return }
    const today = todayISO()
    const heightCm = heightCmFromText(draft.height)
    const startWeight = fromDisplayMass(decimalNumber(draft.startWeight), draft.unit)
    const targetWeight = fromDisplayMass(decimalNumber(draft.targetWeight), draft.unit)
    const name = formatPersonName(draft.name).trim()
    const durationChanged = profile.preferredWorkoutMinutes !== draft.preferredWorkoutMinutes
    const planInputsChanged = !editing
      || S.profile?.goal !== draft.goal
      || S.profile?.experience !== draft.experience
      || Number(currentProfileWeight(S)) !== startWeight
      || S.planMode !== draft.planMode
      || (draft.planMode === 'weekly' && scheduled.length !== days.length)
    const regeneratePlan = planInputsChanged && (!editing || !durationChanged)
    update(state => {
      state.profile = {
        ...normalizeProfile(state.profile, state.body),
        name,
        avatarId: draft.avatarId,
        birthDate: draft.birthDate,
        sex: draft.sex,
        heightCm,
        startWeight,
        goal: draft.goal,
        experience: draft.experience,
        preferredWorkoutMinutes: draft.preferredWorkoutMinutes,
        completedAt: state.profile?.completedAt || Date.now(),
      }
      state.body = draft.sex
      state.bodyDiagramChosen = true
      state.displayUnit = draft.unit
      state.targetW = targetWeight
      state.planMode = draft.planMode

      const existing = state.bodyweight.find(entry => entry.d === today)
      if (existing) { existing.w = startWeight; existing.t = Date.now() }
      else state.bodyweight.push({ d: today, w: startWeight, t: Date.now() })
      state.bodyweight.sort((a, b) => a.d.localeCompare(b.d))

      const ready = regeneratePlan
        ? applyPersonalizedPlan(state, state.profile, draft.planMode === 'daily' ? 7 : days.length, { daily: draft.planMode === 'daily' })
        : state.routines
      applySchedule(state, ready, regeneratePlan)
      state.onboardingDone = true
    })
    if (useStore.getState().persistence?.state === 'error') { setError(t('Não foi possível salvar neste dispositivo. Tente novamente.')); return }
    emit('onboarding_step_completed', 'days')
    emit('onboarding_completed', 'saved', 'local_saved')
    onDone?.()
    if (editing && durationChanged) confirmWorkoutDurationRefit(profile.preferredWorkoutMinutes, planInputsChanged ? refitEditedPlan : undefined)
  }

  const saveProgress = () => {
    const heightCm = heightCmFromText(draft.height)
    const startWeight = fromDisplayMass(decimalNumber(draft.startWeight), draft.unit)
    const targetWeight = fromDisplayMass(decimalNumber(draft.targetWeight), draft.unit)
    const name = formatPersonName(draft.name).trim()
    const previousMinutes = profile.preferredWorkoutMinutes
    const profilePlanChanged = profile.goal !== draft.goal || profile.experience !== draft.experience
      || Number(currentProfileWeight(S)) !== startWeight || S.planMode !== draft.planMode
    if (!isValidWorkoutMinutes(draft.preferredWorkoutMinutes)) { setError('Escolha de 15 a 180 minutos, em intervalos de 5.'); return }
    if (!name && !S.profile?.name) { setError(t('Enter your name to continue.')); return }
    update(state => {
      const current = normalizeProfile(state.profile, state.body)
      state.profile = {
        ...current,
        preferredWorkoutMinutes: draft.preferredWorkoutMinutes,
        ...(name ? { name } : {}),
        ...(draft.avatarId ? { avatarId: draft.avatarId } : {}),
        ...(draft.birthDate ? { birthDate: draft.birthDate } : {}),
        ...(draft.sex ? { sex: draft.sex } : {}),
        ...(heightCm ? { heightCm } : {}),
        ...(startWeight ? { startWeight } : {}),
        ...(draft.goal ? { goal: draft.goal } : {}),
        ...(draft.experience ? { experience: draft.experience } : {}),
      }
      state.body = draft.sex || state.body
      if (draft.sex) state.bodyDiagramChosen = true
      state.displayUnit = draft.unit
      if (targetWeight) state.targetW = targetWeight
      state.planMode = draft.planMode
      if (startWeight) {
        const today = todayISO()
        const existing = state.bodyweight.find(entry => entry.d === today)
        if (existing) { existing.w = startWeight; existing.t = Date.now() }
        else state.bodyweight.push({ d: today, w: startWeight, t: Date.now() })
        state.bodyweight.sort((a, b) => a.d.localeCompare(b.d))
      }
    })
    if (useStore.getState().persistence?.state === 'error') { setError(t('Não foi possível salvar neste dispositivo. Tente novamente.')); return }
    onDone?.()
    if (editing && previousMinutes !== draft.preferredWorkoutMinutes) confirmWorkoutDurationRefit(previousMinutes, profilePlanChanged ? refitEditedPlan : undefined)
  }

  /** @type {import('framer-motion').HTMLMotionProps<'div'>} */
  const slide = reduceMotion ? {} : {
    initial: { opacity: 0, x: direction * 24 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: direction * -18 },
    transition: { duration: 0.2, ease: [0.2, 0.8, 0.2, 1] },
  }

  const views = [
    <div className="wizard-step" key="name">
      <span className="wizard-kicker">{t('Your profile')}</span>
      <h1>{editing ? t('Edit your personal data') : t("Let's build your plan")}</h1>
      <p>{t('These details personalize your progress, body map and training suggestions.')}</p>
      <label className="wizard-label" htmlFor="wizard-name">{t('Your name')}</label>
      <TextField id="wizard-name" autoFocus={!reduceMotion} maxLength={50} autoComplete="name" value={draft.name} onChange={event => set({ name: formatPersonName(event.target.value) })} placeholder={t('How should we call you?')} />
    </div>,
    <div className="wizard-step wizard-avatar-step" key="avatar">
      <span className="wizard-kicker">{t('Your avatar')}</span>
      <h1>{t('Choose your avatar')}</h1>
      <p>{t('Pick the character that will represent you in the app. You can change it whenever you want.')}</p>
      <AvatarPicker value={draft.avatarId} onChange={avatarId => set({ avatarId })} t={t} />
    </div>,
    <div className="wizard-step wizard-body-step" key="body">
      <span className="wizard-kicker">{t('About you')}</span>
      <h1>{t('Your body profile')}</h1>
      <p>{t('The body diagram adapts to your selection and is used in your statistics.')}</p>
      <div className="wizard-body-choice">
        <div className="wizard-avatar" aria-hidden="true"><BodyMap body={draft.sex} view="front" decorative /></div>
        <div className="wizard-body-fields">
          <span className="wizard-label">{t('Sex')}</span>
          <Segmented options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]} value={draft.sex} onChange={sex => set({ sex })} />
          <small>{t('The body map and body statistics follow this selection.')}</small>
        </div>
      </div>
      <span className="wizard-label">{t('Date of birth')}</span>
      <DateWheelPicker value={draft.birthDate} max={maxDate} reducedMotion={reduceMotion} onChange={birthDate => set({ birthDate })} />
    </div>,
    <div className="wizard-step" key="measurements">
      <span className="wizard-kicker">{t('Measurements')}</span>
      <h1>{t('Your starting point')}</h1>
      <p>{t('Your first weight starts the progress chart and remains saved as your registration weight.')}</p>
      <span className="wizard-label">{t('Weight unit')}</span>
      <Segmented options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]} value={draft.unit} onChange={switchUnit} />
      <div className="wizard-measure-grid">
        <label><span>{t('Height')}</span><span className="wizard-input-unit"><input className="field" inputMode="decimal" placeholder="1,76" value={draft.height} onChange={event => set({ height: heightInput(event.target.value, draft.height) })} /><i>m</i></span></label>
        <label><span>{t('Body weight')}</span><span className="wizard-input-unit"><input className="field" inputMode="decimal" placeholder="71,2" value={draft.startWeight} onChange={event => set({ startWeight: weightInput(event.target.value) })} /><i>{draft.unit}</i></span></label>
      </div>
      <label className="wizard-label" htmlFor="wizard-target">{t('Target weight')} <small>{t('optional')}</small></label>
      <span className="wizard-input-unit"><input id="wizard-target" className="field" inputMode="decimal" placeholder="68,0" value={draft.targetWeight} onChange={event => set({ targetWeight: weightInput(event.target.value) })} /><i>{draft.unit}</i></span>
    </div>,
    <div className="wizard-step" key="goal">
      <span className="wizard-kicker">{t('Training profile')}</span>
      <h1>{t('What are you training for?')}</h1>
      <p>{t('You can change these answers later without losing any history.')}</p>
      <span className="wizard-label">{t('Main goal')}</span>
      <div className="wizard-choice-grid compact">
        {PROFILE_GOALS.map((goal, index) => <Choice key={goal} selected={draft.goal === goal} icon={['scale', 'figureStrength', 'bolt', 'heart'][index]} title={t(PROFILE_GOAL_LABELS[goal])} onClick={() => set({ goal })} />)}
      </div>
      <span className="wizard-label">{t('Experience')}</span>
      <div className="wizard-levels">
        {EXPERIENCE_LEVELS.map(level => <button type="button" key={level} className={draft.experience === level ? 'on' : ''} aria-pressed={draft.experience === level} onClick={() => set({ experience: level })}>{t(EXPERIENCE_LABELS[level])}</button>)}
      </div>
    </div>,
    <div className="wizard-step" key="mode">
      <span className="wizard-kicker">{t('Plan style')}</span>
      <h1>{t('How do you want to train?')}</h1>
      <p>{t('Both modes keep the same profile, routines and workout history.')}</p>
      <div className="wizard-choice-grid">
        <Choice selected={draft.planMode === 'weekly'} icon="calendar" title={t('Weekly plan')} copy={t('Choose your training days and follow a recurring schedule.')} onClick={() => set({ planMode: 'weekly' })} />
        <Choice selected={draft.planMode === 'daily'} icon="dumbbell" title={t('Daily plan')} copy={t('Choose the workout you want each day and keep previous days in history.')} onClick={() => set({ planMode: 'daily' })} />
      </div>
      <h2>Quanto tempo você costuma treinar?</h2>
      <p>Escolha a duração média dos seus treinos. O FPP usará esse tempo para organizar seus exercícios. Você poderá mudar quando quiser.</p>
      <WorkoutMinutesSelector value={draft.preferredWorkoutMinutes} onChange={preferredWorkoutMinutes => set({ preferredWorkoutMinutes })} />
    </div>,
    <div className="wizard-step" key="schedule">
      <span className="wizard-kicker">{draft.planMode === 'weekly' ? t('Weekly plan') : t('Daily plan')}</span>
      <h1>{draft.planMode === 'weekly' ? t('Choose your training days') : t("Choose today's workout")}</h1>
      <p>{draft.planMode === 'weekly' ? t('Your exercises, sets, repetitions and starting loads adapt to the number of days you select.') : t('Tomorrow you can choose again. Your completed workouts stay in history.')}</p>
      <div className="wizard-plan-fit"><Icon name="target" /><span><strong>{t('Personalized for {0} · {1}', t(PROFILE_GOAL_LABELS[draft.goal]), t(EXPERIENCE_LABELS[draft.experience]))}</strong><small>{t('Built from your goal, experience, weight and training frequency.')} {t('Starting loads are estimates. Adjust them whenever technique or comfort requires it.')}</small></span></div>
      {draft.planMode === 'weekly' ? <>
        <div className="wizard-week" role="group" aria-label={t('Training days')}>
          {WEEK_DAYS.map(day => <button type="button" key={day} className={days.includes(day) ? 'on' : ''} aria-pressed={days.includes(day)} onClick={() => toggleDay(day)}><span>{t(DAYS[day])}</span><strong>{t(DAYN[day]).slice(0, 3)}</strong></button>)}
        </div>
        <div className="wizard-schedule-preview">
          {WEEK_DAYS.filter(day => days.includes(day)).map((day, index) => {
            const routine = previewRoutines[index % previewRoutines.length]
            return <div key={day}><span>{t(DAYN[day])}</span><p><strong>{routineName(routine)}</strong><small>{exCount(routine.ex.length)} · {Math.ceil(estimateWorkoutDuration(routine.ex, { restSec: routine.planGenerated ? personalizedRestSeconds(draft.goal, draft.experience) : S.restSec }) / 60)} min</small></p></div>
          })}
        </div>
      </> : <div className="wizard-routine-grid">
        {previewRoutines.map(routine => {
          const key = routine.personalizedKey || routine.starterKey || `custom:${routine.id}`
          const selected = dailyRoutineKey === key || dailyRoutineKey === routine.starterKey
          return <button type="button" key={routine.id} className={selected ? 'on' : ''} aria-pressed={selected} onClick={() => setDailyRoutineKey(key)}>
          <span className="lrow-i"><RoutineMuscleThumb routine={routine} body={S.body} /></span><strong>{routineName(routine)}</strong><small>{exCount(routine.ex.length)} · {Math.ceil(estimateWorkoutDuration(routine.ex, { restSec: routine.planGenerated ? personalizedRestSeconds(draft.goal, draft.experience) : S.restSec }) / 60)} min</small>
          </button>
        })}
      </div>}
    </div>,
  ]

  return <main className="plan-wizard" aria-labelledby="wizard-title">
    <div className="wizard-shell">
      <div className="wizard-topbar">
        <button
          type="button"
          className="iconbtn"
          disabled={!editing && step === 0}
          onClick={() => step === 0 ? onCancel?.() : go(step - 1)}
          aria-label={editing && step === 0 ? t('Cancel') : t('Back')}
        ><Icon name={editing && step === 0 ? 'xmark' : 'chevronLeft'} /></button>
        <div className="wizard-progress" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}><i style={{ width: `${((step + 1) / total) * 100}%` }} /></div>
        <span>{step + 1}/{total}</span>
      </div>
      <div className="wizard-stage" id="wizard-title">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div key={step} {...slide}>{views[step]}</motion.div>
        </AnimatePresence>
      </div>
      {error && <div className="wizard-error" role="alert"><Icon name="info" />{error}</div>}
      <div className="wizard-actions">
        {editing && step < total - 1 && <Button variant="ghost" onClick={saveProgress}>{t('Save')}</Button>}
        {step < total - 1
          ? <Button variant="primary" trailingIcon="chevronRight" onClick={() => go(step + 1)}>{t('Continue')}</Button>
          : <Button variant="primary" icon="check" onClick={finish}>{editing ? t('Save changes') : t('Finish setup')}</Button>}
      </div>
    </div>
  </main>
}
