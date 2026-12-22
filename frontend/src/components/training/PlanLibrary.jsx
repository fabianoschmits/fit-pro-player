import usePlanLibrary from './usePlanLibrary.js'
import PlanLibraryReview from './PlanLibraryReview.jsx'
import { appErrorMessage } from '../../lib/app-errors.js'
import { personalPlanPreview } from '../../lib/personal-plan-preview.js'
import TrainingPlanPreview from './TrainingPlanPreview.jsx'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { useStore } from '../../store/useStore.js'
import { createProfessionalWorkflowRepository } from '../../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../../lib/supabase-client.js'
import { weeklyPlanToWorkspace } from '../../lib/training-workspace.js'
import { DAYS } from '../../lib/professional-program.js'
import { DAYN, DAYS as shortDays, exCount } from '../../lib/format.js'
import { t } from '../../lib/i18n.js'
import { Button } from '../ui.jsx'
import { useUI } from '../../store/useUI.js'
import Icon from '../Icon.jsx'
import { compareProfessionalPlanVersions } from '../../lib/professional-plan-diff.js'
import { useNavigate } from 'react-router-dom'
import ProfessionalPlanApplyButton, { isProfessionalPlanActive, openPlanApplication } from './ProfessionalPlanApplyButton.jsx'
import { exerciseName, exOr } from '../../lib/exercises.js'

import './received-plans.css'

const PAGE_SIZE = 5
const weekOrder = [1, 2, 3, 4, 5, 6, 0]

function ReceivedWeek({ workouts }) {
  const scheduled = new Map(workouts.filter(w => !w.removed && w.routine?.ex.length).map(w => [w.day, w.routine]))
  if (!scheduled.size) return <span data-empty="true">{t('Nenhum treino programado.')}</span>
  const total = [...scheduled.values()].reduce((sum, routine) => sum + routine.ex.length, 0)
  return <>
    <span className="received-week">
      {weekOrder.map(day => {
        const routine = scheduled.get(day)
        const label = [t(DAYN[day]), routine ? routine.name : t('Rest'), routine && exCount(routine.ex.length)].filter(Boolean).join(' · ')
        return <span key={day} data-scheduled={Boolean(routine)} role="img" aria-label={label} title={label}>
          {t(shortDays[day])}
        </span>
      })}
    </span>
    <span className="received-total"><Icon name="dumbbell"/>{exCount(total)}</span>
  </>
}

export function activePlanSource(state, items = []) {
  if (!state.activeLibraryId) return 'self'
  const item = items.find(entry => entry.id === state.activeLibraryId)
  // A newer version can be visible before the athlete confirms the switch.
  if (item && item.source_type !== 'professional') return 'self'
  return state.assignedProgram?.versionId ? 'professional' : 'self'
}

function PlanPreviewSheet({ item, state = undefined, routineId = undefined }) {
  return <section className="plan-library-preview-sheet">
    <div className="row between sheet-title-row"><h2>{item.title}</h2></div>
    <p>{item.professional_name ? `Prof. ${item.professional_name}` : 'Criado por mim'}</p>
    <TrainingPlanPreview state={state} initialRoutineId={routineId} />
  </section>
}

const fieldNames = { sets: 'Séries', reps: 'Repetições', load: 'Carga', rest: 'Descanso', duration: 'Duração', distance: 'Distância', notes: 'Observações', rir: 'RIR', rpe: 'RPE' }
const exerciseLabel = id => exerciseName(exOr(id))
const displayValue = (field, value) => {
  if (value == null || value === '') return '—'
  if (field === 'rest' || field === 'sec') return `${value}s`
  if (field === 'min' || field === 'duration') return `${value} min`
  if (field === 'load') return `${value} kg`
  if (field === 'mode') return value === 'time' ? 'Por tempo' : value === 'cardio' ? 'Cardio' : 'Repetições'
  if (field === 'unit') return value === 'lb' ? 'lb' : 'kg'
  if (field === 'sg') return value ? 'Em superset' : 'Sem superset'
  return String(value)
}
const fieldLabel = fieldNames => ({ ...fieldNames, duration: 'Duração', distance: 'Distância', speed: 'Velocidade', mode: 'Formato', sec: 'Duração', min: 'Duração', unit: 'Unidade', effort: 'Esforço', sg: 'Superset' })
function PlanUpdateSheet({ item, workout, close, acknowledge, onView }) {
  const update = item.plan_update
  const dayKey = DAYS[workout.day]
  const previousVersion = item.workout_update_bases?.[dayKey]?.version || update?.previous_version
  const diff = compareProfessionalPlanVersions(previousVersion, update?.next_version || item.version)
  const day = diff.days.find(entry => entry.day === dayKey)
  const title = workout.routine?.name || day?.previousTitle || day?.nextTitle || 'Descanso'
  return <section className="plan-library-preview-sheet plan-update-sheet">
    <div className="row between sheet-title-row"><h2>{update?.is_first ? 'Novo plano do seu profissional' : 'Treino atualizado'}</h2></div>
    <p><strong>{title}{day?.previousTitle && day.previousTitle !== day.nextTitle ? ` · ${day.previousTitle} → ${day.nextTitle}` : ''}</strong><br />Prof. {item.professional_name || 'Profissional'}</p>
    {day?.type === 'added' && <p><span className="tag acc">Adicionado</span> Novo treino programado para este dia.</p>}
    {day?.type === 'removed' && <p><span className="tag">Removido</span> Este treino não está mais programado neste dia.</p>}
    {day?.titleChanged && <p><span className="tag">Nome do treino alterado</span> {day.previousTitle} → {day.nextTitle}</p>}
    {day?.exercises.added.map(exercise => <p key={`a-${exercise.exerciseId}`}><span className="tag acc">Adicionado</span> {exerciseLabel(exercise.exerciseId)} {exercise.sets ? `· ${exercise.sets} × ${exercise.reps || ''}` : ''}</p>)}
    {day?.exercises.removed.map(exercise => <p key={`r-${exercise.exerciseId}`}><span className="tag">Removido</span> {exerciseLabel(exercise.exerciseId)} {exercise.sets ? `· ${exercise.sets} × ${exercise.reps || ''}` : ''}</p>)}
    {day?.exercises.changed.map(exercise => <div className="card" key={exercise.exerciseId}><strong>{exerciseLabel(exercise.exerciseId)}</strong>{exercise.changes.map(change => <small className="block" key={change.field}>{fieldLabel(fieldNames)[change.field] || 'Configuração'}: {displayValue(change.field, change.previous)} → {displayValue(change.field, change.next)}</small>)}</div>)}
    {day?.exercises.reordered && <p><span className="tag">Alterado</span> A ordem dos exercícios foi atualizada.</p>}
    <div className="row gap">{workout.routine?.id && day?.type !== 'removed' && <Button variant="primary" onClick={() => { acknowledge(); close(); onView() }}>Ver treino atualizado</Button>}<Button variant="tinted" onClick={() => { acknowledge(); close() }}>Entendi</Button></div>
  </section>
}

export default function PlanLibrary({ onUpdates = undefined, children = undefined, variant = 'personal' }) {
  const { user } = useAuth()
  return <AccountPlanLibrary key={user?.id || 'guest'} user={user} variant={variant} onUpdates={onUpdates}>{children}</AccountPlanLibrary>
}

function AccountPlanLibrary({ user, onUpdates = undefined, children = undefined, variant = 'personal' }) {
  const nav = useNavigate()
  const state = useStore(s => s.S)
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const {data,setData,error,setError,loading,refresh,loadMore,hasMore,generation}=usePlanLibrary({repo,accountId:user?.id})
  const [visible,setVisible]=useState(PAGE_SIZE)
  const [choice, setChoice] = useState(null)
  const source = activePlanSource(state, data.items)
  const selectionKey = `${state.activeLibraryId || ''}:${state.assignedProgram?.versionId || ''}:${source}`
  if (choice && choice.key !== selectionKey) setChoice(null)
  const choose = value => setChoice({ key: selectionKey, value })
  const acknowledge = async (item, dayKey) => {
    const update = item.plan_update
    if (!update) return
    const request = generation.current
    try {
      const versionId = update.next_version?.id || item.version?.id
      if (repo.markProfessionalPlanUpdateDaySeen) await repo.markProfessionalPlanUpdateDaySeen(item.id, versionId, dayKey)
      else await repo.markLibraryWorkoutSeen(item.id, dayKey, versionId)
      if (request !== generation.current) return
      setData(current => ({ ...current, items: current.items.map(entry => {
        if (entry.id !== item.id) return entry
        const workoutUpdates = { ...entry.workout_updates }; delete workoutUpdates[dayKey]
        return { ...entry, workout_updates: workoutUpdates, plan_update: Object.keys(workoutUpdates).length ? entry.plan_update : null }
      }) }))
    } catch (failure) { if (request === generation.current) setError(appErrorMessage(failure, 'Não foi possível marcar a atualização como vista. Tente novamente.')) }
  }
  const open = async workout => {
    const { item, day } = workout
    if (item.workout_updates?.[DAYS[day]] && item.plan_update) {
      useUI.getState().openSheet(close => <PlanUpdateSheet item={item} workout={workout} close={close} acknowledge={() => acknowledge(item, DAYS[day])} onView={() => { const current = useStore.getState().S; const activeRoutineId = isProfessionalPlanActive(current, item.id, item.version?.id) && current.week[day]; if (activeRoutineId) nav(`/plan/r/${activeRoutineId}`); else openPreview(workout) }} />, { className: 'plan-preview-sheet-shell' })
      return
    }
    const current = useStore.getState().S
    const activeId = isProfessionalPlanActive(current, item.id, item.version?.id) && current.week[day]
    if (activeId && !item.workout_updates?.[DAYS[day]]) nav('/plan/r/' + activeId)
    else openPreview(workout)
  }
  const openPreview = async workout => {
    const { item, workspace, routine, day } = workout
    if (!routine?.id) return
    useUI.getState().openSheet(() => <PlanPreviewSheet item={{ ...item, title: routine.name }} state={workspace} routineId={routine.id} />, { className: 'plan-preview-sheet-shell' })
    const dayKey = DAYS[day], changeVersion = item.workout_updates?.[dayKey]
    if (!changeVersion) return
    const request = generation.current
    try {
      await repo.markLibraryWorkoutSeen(item.id, dayKey, changeVersion)
      if (request !== generation.current) return
      setData(current => ({ ...current, items: current.items.map(entry => {
        if (entry.id !== item.id || entry.workout_updates?.[dayKey] !== changeVersion) return entry
        const updates = { ...entry.workout_updates }
        delete updates[dayKey]
        return { ...entry, workout_updates: updates }
      }) }))
    } catch (failure) { if (request === generation.current) setError(appErrorMessage(failure, 'Não foi possível marcar a atualização como vista. Abra o treino novamente para tentar.')) }
  }
  const professionalWorkouts = useMemo(() => data.items.filter(item => item.source_type === 'professional' && (item.available || item.id === state.activeLibraryId)).flatMap(item => {
    const workspace = weeklyPlanToWorkspace(item.version?.weekly_plan, item.version?.workout_titles)
    const previous = weeklyPlanToWorkspace(item.plan_update?.previous_version?.weekly_plan, item.plan_update?.previous_version?.workout_titles)
    const currentByDay = new Map(workspace.routines.map(routine => [Number(Object.entries(workspace.week).find(([, id]) => id === routine.id)?.[0]), routine]))
    const previousByDay = new Map(previous.routines.map(routine => [Number(Object.entries(previous.week).find(([, id]) => id === routine.id)?.[0]), routine]))
    const pendingDays = Object.keys(item.workout_updates || {}).map(day => DAYS.indexOf(day))
    pendingDays.forEach(day => {
      const base = item.workout_update_bases?.[DAYS[day]]?.version
      if (!base) return
      const baseWorkspace = weeklyPlanToWorkspace(base.weekly_plan, base.workout_titles)
      const baseRoutine = baseWorkspace.routines.find(routine => routine.id === baseWorkspace.week[day])
      if (baseRoutine) previousByDay.set(day, baseRoutine)
    })
    return [...new Set([...currentByDay.keys(), ...pendingDays])].sort((a,b) => (a+6)%7 - (b+6)%7).map(day => ({ item, workspace, routine: currentByDay.get(day) || previousByDay.get(day), day, removed: !currentByDay.has(day) && pendingDays.includes(day) }))
  }), [data.items, state.activeLibraryId])
  const openRef = useRef(open)
  openRef.current = open
  useEffect(() => {
    onUpdates?.(Object.fromEntries(professionalWorkouts.filter(workout => isProfessionalPlanActive(state, workout.item.id, workout.item.version?.id) && workout.item.workout_updates?.[DAYS[workout.day]]).map(workout => [workout.day, () => openRef.current(workout)])))
  }, [professionalWorkouts, onUpdates, state])
  const removeProfessional = useCallback(() => openPlanApplication({
    personal: true, removing: true, userId: user?.id, repo,
    onApplied: refresh,
  }), [user?.id, repo, refresh])
  const priority = item => item.available && item.plan_update ? 2 : Number(item.id === state.activeLibraryId)
  const professionalPlans = data.items
    .filter(item => item.source_type === 'professional' && (item.available || item.id === state.activeLibraryId))
    .sort((a, b) => priority(b) - priority(a))
  const shownPlans = professionalPlans.slice(0, visible)

  const professionalActive = source === 'professional'
  const hasProfessional = professionalActive || data.items.some(item => item.source_type === 'professional' && item.available)
  const personalPreview = personalPlanPreview(state, data.items)
  const selectedChoice = choice?.key === selectionKey ? choice.value : source
  if (variant === 'received') return <section className="received-workouts plan-library received-board"><h2>{t('Received plans')}</h2>
    {hasMore && <p className="plan-review-meta">{t('Showing received plans among loaded library items.')}</p>}
    {loading&&<p role="status">{t('Loading…')}</p>}{error&&<p role="alert">{error}<Button onClick={()=>refresh()}>{t('Try again')}</Button></p>}
    {!loading && !error && !professionalPlans.length && <p className="fpp-empty-inline">{t(hasMore ? 'No received plans in the loaded items.' : 'No received plans yet.')}</p>}
    {professionalPlans.map(item => {
      const active = isProfessionalPlanActive(state, item.id, item.version?.id)
      const workouts = professionalWorkouts.filter(workout => workout.item === item)
      return <details key={item.id} className="coach-card professional-received-plan" data-active={active}>
        <summary>
          <span className="plan-received-state">{t(active ? 'Plan in use' : item.plan_update ? 'New update available' : 'Review plan')}</span>
          <strong>{item.title || t('Received plan')}</strong>
          <span className="received-author">{item.professional_name || t('Profissional')}{item.version?.version_number != null && ' · v' + item.version.version_number}</span>
          <ReceivedWeek workouts={workouts}/>
        </summary>
        <PlanLibraryReview item={item} repo={repo} onApplied={refresh} />
      </details>
    })}
    {hasMore&&<Button disabled={loading} onClick={loadMore}>{t('Load more')}</Button>}
  </section>
  if (!user?.id) return <>{children}</>
  if (!hasProfessional) return <>{children}{error&&<p role="alert">{error}<Button onClick={()=>refresh()}>{t('Try again')}</Button></p>}{hasMore&&<Button disabled={loading} onClick={loadMore}>{t('Load more library items')}</Button>}</>
  return <section className="plan-library received-workouts">
    <div className="plan-mode-options plan-library-chooser" role="group" aria-label="Escolher plano">
      <button type="button" className={selectedChoice === 'professional' ? 'on' : ''} aria-pressed={selectedChoice === 'professional'} onClick={() => choose('professional')}>Treino do profissional</button>
      <button type="button" className={selectedChoice === 'self' ? 'on' : ''} aria-pressed={selectedChoice === 'self'} onClick={() => choose('self')}>Meus treinos</button>
    </div>
    {selectedChoice === 'self' && professionalPlans.some(item => item.available && item.plan_update && !isProfessionalPlanActive(state,item.id,item.version?.id)) &&
      <Button variant="tinted" icon="clipboard" onClick={() => choose('professional')}>{t('New update available')}</Button>}
    {selectedChoice === 'self' ? <>
      <section className="personal-plan-preview" aria-label="Visualização do plano pessoal">
        <h4>Seu plano pessoal</h4>
        <p>{personalPreview.planMode === 'daily' ? 'Plano diário' : 'Plano semanal'}</p>
        {professionalActive && <p>Visualização. O plano ativo só muda após confirmar a aplicação.</p>}
        {children}
        {Object.keys(personalPreview.dayPlan).length > 0 && <ul>
          {Object.entries(personalPreview.dayPlan).sort(([a], [b]) => a.localeCompare(b)).map(([date, id]) => <li key={date}>
            <time>{date}</time>: {id === null || id === 'rest' ? 'Descanso' : personalPreview.routines.find(routine => routine.id === id)?.name}
          </li>)}
        </ul>}
      </section>
      {professionalActive && <ProfessionalPlanApplyButton personal repo={repo} onApplied={refresh} />}
    </> : <>
    {error && <p role="alert">{error} <Button onClick={() => refresh()}>Tentar novamente</Button></p>}
    {loading && <p className="plan-review-meta" role="status">{t('Loading…')}</p>}
    {!loading && !shownPlans.length && !error && <div className="card plan-library-empty"><Icon name="clipboard" /><div><strong>Nenhum treino recebido</strong><p>Quando um profissional enviar um plano, os treinos aparecerão aqui.</p></div></div>}
    {shownPlans.map(item => {
      const workouts = professionalWorkouts.filter(workout => workout.item.id === item.id)
      const active = isProfessionalPlanActive(state, item.id, item.version?.id)
      return <section className="card professional-plan-preview" key={item.id} aria-label={`Semana de ${item.title || 'plano profissional'}`}>
        <h4>{item.title || 'Plano profissional'}</h4>
        <p>Prof. {item.professional_name || 'Profissional'}{item.version?.version_number != null && ' · v' + item.version.version_number}</p><p role="status">{t(active?'Plan in use':'Received plan')}</p>
        {item.plan_update && !active && <p className="tag acc">Atualização disponível para a semana</p>}
        <div className="list plan-routine-list">{workouts.map(workout => <button key={`${item.id}:${workout.day}`} className={`item received-workout-card${workout.removed ? ' removed' : ''}`} onClick={() => open(workout)}>
          <span className="grow">
            <span className="tt">{workout.routine?.name || 'Descanso'}</span>
            <span className="ss">{workout.removed ? t('Rest') : exCount(workout.routine?.ex.length || 0)}</span>
            {item.workout_updates?.[DAYS[workout.day]] && <span className="tag acc workout-update-badge">Atualizado</span>}
          </span>
          {workout.day != null && (
            <span className="routine-assigned-days count-1">
              <span className="routine-assigned-day">{t(DAYN[workout.day])}</span>
            </span>
          )}
          <Icon name="chevronRight" />
        </button>)}</div>
        {!active && item.available && workouts.some(workout => !workout.removed && workout.routine?.ex.length) && <ProfessionalPlanApplyButton libraryPlanId={item.id} versionId={item.version?.id} repo={repo} onApplied={refresh} />}
      </section>
    })}
    {professionalPlans.length > shownPlans.length && <Button className="plan-show-more" variant="ghost" onClick={() => setVisible(count => count + PAGE_SIZE)}>Ver mais planos</Button>}
    {hasMore && <Button disabled={loading} variant="ghost" onClick={loadMore}>{t('Load more library items')}</Button>}
    </>}
    {professionalActive && selectedChoice === 'professional' && <Button variant="ghost" className="plan-remove-professional" onClick={removeProfessional}>{t('Remove professional plan')}</Button>}
  </section>
}
