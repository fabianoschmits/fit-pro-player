import { trackInsight } from '../lib/insights-client.js'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { exOr, exerciseName } from '../lib/exercises.js'
import { effectiveRoutine, lastEntryFor, buildSets, freestyleConfig, defaultConfig, setsDoneActive, supersetUnits, unitOf, modeOf, isBw, cascadeWeight, insertWarmupRow, removeRowAt, pairAdjacent, unpairSuperset, cleanupSg } from '../lib/history.js'
import { todayISO, exCount, DAYN, routineId } from '../lib/format.js'
import { beep, vibrate } from '../lib/sound.js'
import { t } from '../lib/i18n.js'
import { setProgressHighWater, supersetFlowStep } from '../lib/supersetFlow.js'
import AnimatedDetails from '../components/AnimatedDetails.jsx'
import WorkoutExercisePlayer from '../components/WorkoutExercisePlayer.jsx'
import '../workout-player.css'
import '../workout-player-accessibility.css'
import { startFlow, exercisePicker, exConfigSheet, topWeightSheet, finishWorkout, workoutCompleteSheet, confirmSheet, abandonWorkout } from '../sheets.jsx'
import Icon from '../components/Icon.jsx'
import RoutineMuscleThumb from '../components/RoutineMuscleThumb.jsx'
import { Button } from '../components/ui.jsx'
import { nextPrescription, applyPrescription } from '../lib/progression.js'
import {  DEFAULT_GLYPH } from '../lib/glyphs.js'
import { routineName } from '../lib/starter.js'
import { isWarmupRow } from '../lib/workout-model.js'
import { applyPreviousSetValues, replaceSessionExercise, editSessionExercise, snapshotSessionExercise, startSessionExecution } from '../lib/workout-session.js'
import { createFlexSelection, toggleFlexSelection, confirmFlexSelection, estimateWorkoutDuration, getPreferredWorkoutMinutes } from '../lib/workout-duration.js'
import WorkoutDurationSheet from '../components/WorkoutDurationSheet.jsx'
import ExerciseSpriteThumb from '../components/ExerciseSpriteThumb.jsx'
import ExerciseGuideAnimation from '../components/ExerciseGuideAnimation.jsx'
import ExerciseMedia3D from '../features/exercise-3d/ExerciseMedia3D.jsx'
import { hasExercise3d } from '../features/exercise-3d/catalog.js'
import { hasExerciseGuideAsset } from '../lib/exercise-guide-assets.js'

/* ---------- start chooser (no active workout) ---------- */
function StartChooser() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const today = todayISO()
  const scheduledToday = effectiveRoutine(S, today)
  const todayR = scheduledToday?.ex.length ? scheduledToday : null
  const emptyToday = scheduledToday && !scheduledToday.ex.length ? scheduledToday : null
  const todayOvr = S.dayPlan[today] !== undefined
  const restDay = !scheduledToday
  const completedToday = todayR ? [...S.workouts].reverse().find(workout => workout.d === today && workout.routineId === todayR.id) : null
  const availableRoutines = S.routines.filter(r => r.ex.length && (restDay || r !== todayR))
  const createTodayPlan = () => {
    const r = { id: routineId(), name: t("Today's plan"), emoji: DEFAULT_GLYPH, ex: [] }
    update(state => {
      state.routines.push(r)
      state.dayPlan[today] = r.id
    })
    nav('/plan/r/' + r.id)
  }
  return <div className="narrow workout-start-view page-scenery fpp-ui-view fpp-screen-workout">
    <div className="hdr"><div><h1>{t('Start workout')}</h1><div className="sub">{t(DAYN[new Date().getDay()])} — {scheduledToday ? t('today is {0}', routineName(scheduledToday)) : t('rest day, but no one’s stopping you')}</div></div></div>
    {completedToday && <div className="card" style={{ borderColor: 'var(--acc)' }}>
      <h2 className="accent">{t(completedToday.endedEarly ? 'Treino do dia encerrado mais cedo' : 'Treino do dia concluído')}</h2>
      <div className="row between" style={{ marginBottom: 12 }}>
        <div><div className="big">{routineName(todayR)}</div><div className="muted small">{exCount(completedToday.entries?.length || 0)}</div></div>
        <span className="lrow-i" style={{ width: 38, height: 38 }}><RoutineMuscleThumb routine={todayR} body={S.body} /></span>
      </div>
      <Button variant="primary" icon="play" onClick={() => startFlow(null)}>{t('Start another workout')}</Button>
    </div>}
    {!completedToday && todayR && <div className="card" style={{ borderColor: 'var(--acc)' }}>
      <h2 className="accent">{t("Today's plan")}{todayOvr ? ' · ' + t('rescheduled') : ''}</h2>
      <div className="row between" style={{ marginBottom: 12 }}>
        <div><div className="big">{routineName(todayR)}</div><div className="muted small">{exCount(todayR.ex.length)}</div></div>
        <span className="lrow-i" style={{ width: 38, height: 38 }}><RoutineMuscleThumb routine={todayR} body={S.body} /></span>
      </div>
      <Button variant="primary" icon="play" onClick={() => startFlow(todayR.id)}>{t('Start {0}', routineName(todayR))}</Button>
    </div>}
    {!completedToday && emptyToday && <div className="card">
      <h2>{t("Today's plan")}</h2>
      <div className="row between" style={{ marginBottom: 12 }}>
        <div><div className="big">{routineName(emptyToday)}</div><div className="muted small">{exCount(0)}</div></div>
        <span className="lrow-i" style={{ width: 38, height: 38 }}><RoutineMuscleThumb routine={emptyToday} body={S.body} /></span>
      </div>
      <Button variant="primary" icon="plus" onClick={() => nav('/plan/r/' + emptyToday.id)}>{t('Add exercise')}</Button>
    </div>}
    {!restDay && !completedToday && availableRoutines.length > 0 && <><h4 className="sec">{t('Other routines')}</h4>
      <div className="list">{availableRoutines.map(r => <div key={r.id} className="item fpp-item-button" role="button" tabIndex={0} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); startFlow(r.id) } }} onClick={() => startFlow(r.id)}>
        <span className="lrow-i"><RoutineMuscleThumb routine={r} body={S.body} /></span>
        <div className="grow"><div className="tt">{routineName(r)}</div><div className="ss">{exCount(r.ex.length)}</div></div>
        <span className="tag acc">{t('Start')}</span></div>)}</div></>}
    <div style={{ height: 14 }} />
    {restDay && <div className="card">
      <h2>{t('No workout scheduled today')}</h2>
      <div className="muted small" style={{ marginBottom: 12 }}>{t('Choose a workout for today or do a freestyle workout.')}</div>
      {availableRoutines.length > 0 && <><h4 className="sec">{t('Choose a workout for today')}</h4><div className="list">{availableRoutines.map(r => <div key={r.id} className="item fpp-item-button" role="button" tabIndex={0} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); startFlow(r.id) } }} onClick={() => startFlow(r.id)}>
        <span className="lrow-i"><RoutineMuscleThumb routine={r} body={S.body} /></span>
        <div className="grow"><div className="tt">{routineName(r)}</div><div className="ss">{exCount(r.ex.length)}</div></div>
        <span className="tag acc">{t('Start')}</span>
      </div>)}</div><div style={{ height: 12 }} /></>}
      <Button icon="shuffle" onClick={() => startFlow(null)}>{t('Freestyle workout (pick as you go)')}</Button>
      <div style={{ height: 8 }} />
      <Button variant="primary" icon="plus" onClick={createTodayPlan}>{t('Create a plan for today')}</Button>
    </div>}
    {!restDay && !completedToday && <Button icon="shuffle" onClick={() => startFlow(null)}>{t('Freestyle workout (pick as you go)')}</Button>}
    {!S.routines.some(r => r.ex.length) && <><div style={{ height: 10 }} /><Button variant="primary" onClick={() => nav('/plan')}>{t('Build a plan first')}</Button></>}
  </div>
}

/* ---------- elapsed clock (isolated so the workout tree doesn't re-render every second) ---------- */
export function Elapsed({ active }) {
  const timer = useUI(s => s.timer)
  const work = useUI(s => s.work)
  const manualSet = useUI(s => s.manualSet)
  const [t, setT] = useState('0:00')
  useEffect(() => {
    const tick = () => {
      const now = Date.now()
      let extra = 0
      if (manualSet?.startedAt) extra = now - manualSet?.startedAt
      else if (timer?.startedAt) extra = Math.min(timer?.total * 1000, now - timer?.startedAt)
      else if (work?.phase === 'work' && work?.startedAt) extra = Math.min(work?.total * 1000, now - work?.startedAt)
      else if (work?.phase === 'rest' && work?.restStartedAt) extra = Math.min(work?.restTotal * 1000, now - work?.restStartedAt)
      const s = Math.max(0, Math.floor(((active?.durationMs || 0) + extra) / 1000))
      setT(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'))
    }
    tick(); const iv = setInterval(tick, 1000); return () => clearInterval(iv)
  }, [active?.durationMs, manualSet?.startedAt, timer?.startedAt, work?.startedAt, work?.restStartedAt, timer?.total, work?.phase, work?.total, work?.restTotal])
  return <span>{t}</span>
}

/* Optional edits stay together below the exercise, away from execution controls. */
function ExerciseAdjustments({ entryIdx, locked, onAddSet = undefined, onRemoveSet, onAddWarmup, onRemoveSetAt, onUseLast, onReplace, onPairPrev, onPairNext }) {
  const S = useStore(s => s.S)
  const entry = S.active?.entries[entryIdx]
  if (!entry) return null
  const allDone = entry.sets.length > 0 && entry.sets.every(set => set.done)
  const hasPrevious = !!lastEntryFor(S, entry.id)
  const warmups = entry.sets.map((set, idx) => ({ set, idx })).filter(({ set }) => isWarmupRow(set))
  return <section className="workout-tool-group" data-exidx={entryIdx}>
    <h3>{exerciseName(exOr(entry.id))}</h3>
    <div className="workout-tool-actions">
      {!allDone && <>
        <Button size="sm" variant="ghost" icon="plus" disabled={locked} onClick={onAddSet}>{t('Add set')}</Button>
        <Button size="sm" variant="ghost" icon="flame" className="workout-warmup-action" disabled={locked} onClick={onAddWarmup}>{t('Add warm-up set')}</Button>
        <Button size="sm" variant="ghost" icon="minus" className="workout-danger-action" disabled={locked || entry.sets.length <= 1} onClick={onRemoveSet}>{t('Remove set')}</Button>
      </>}
      {hasPrevious && <Button size="sm" variant="ghost" icon="reset" className="workout-history-action" disabled={locked} onClick={onUseLast}>{t('Use last values')}</Button>}
      <Button size="sm" variant="ghost" icon="shuffle" disabled={locked} onClick={onReplace}>{t('Replace')}</Button>
      {onPairPrev && <Button size="sm" variant="ghost" icon="link" disabled={locked} onClick={onPairPrev}>{t('Make superset with previous')}</Button>}
      {onPairNext && <Button size="sm" variant="ghost" icon="link" disabled={locked} onClick={onPairNext}>{t('Make superset with next')}</Button>}
    </div>
    {!!warmups.length && <div className="workout-warmup-tools">
      {warmups.map(({ idx }, num) => <Button key={idx} size="sm" variant="ghost" icon="minus" className="workout-danger-action" data-setidx={idx}
        disabled={locked || entry.sets.length <= 1} onClick={() => onRemoveSetAt(idx)}>{t('Remove warm-up set {0}', num + 1)}</Button>)}
    </div>}
  </section>
}

/* ---------- active workout ---------- */
export function removeActiveExercise(idx) {
  // Clear the work callback before indexes can shift. This also protects a confirmation sheet
  // that was opened first and confirmed after a timed hold started.
  useUI.getState().stopWork()
  useUI.getState().stopManualSet()
  useStore.getState().update(s => {
    if (!s.active || !Array.isArray(s.active.entries)) return
    if (idx < 0 || idx >= s.active.entries.length) return
    s.active.entries.splice(idx, 1)
    cleanupSg(s.active.entries)
    if (idx < s.active.cur) s.active.cur--
    if (s.active.cur >= s.active.entries.length) s.active.cur = Math.max(0, s.active.entries.length - 1)
  }, true)
  const active = useStore.getState().S.active
  const queue = useStore.getState().queueSessionOperation
  if (active && queue) void queue({ kind: 'exercise_removed', payload: { active } })
}

function ActiveWorkout() {
  const update = useStore(s => s.update)
  const sessionReadOnly = useUI(s => s.sessionReadOnly)
  useEffect(() => {
    if (!sessionReadOnly) update(state => { state.mediaSize = 'full' })
  }, [update, sessionReadOnly])
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const { startRest, stopRest, work, manualSet, stopManualSet } = useUI()
  const A = S.active
  const queueRef = useRef(null)
  const stageRef = useRef(null)
  const queueHeightBeforeConfirm = useRef(null)
  const [queueOpen, setQueueOpen] = useState(A.flex?.phase === 'review')
  const reducedMotion = useReducedMotion()
  const [animatePreviews, setAnimatePreviews] = useState(true)
  const reviewing = !A.start && A.flex?.phase === 'review'
  useEffect(() => {
    if (reviewing) setQueueOpen(true)
  }, [reviewing])
  useEffect(() => {
    if (A.start && A.flex?.phase === 'confirmed') stageRef.current?.focus({ preventScroll: true })
  }, [A.start, A.flex?.phase])
  const selectedCount = reviewing ? A.flex.outline.filter(item => item.selected).length : A.entries.length
  const estimatedMinutes = Math.ceil(estimateWorkoutDuration(reviewing ? A.entries.filter((_, index) => A.flex.outline[index]?.selected) : A.entries, { restSec: S.restSec }) / 60)
  const overTime = !!A.flex && estimatedMinutes > A.flex.targetMinutes
  const units = supersetUnits(A.entries)
  const cur = Math.min(A.cur, Math.max(0, A.entries.length - 1))
  const unit = A.entries.length ? unitOf(units, cur) : []
  const unitIdx = units.findIndex(u => u === unit)
  const isSuperset = unit.length > 1
  const workoutStarted = !!A.start
  const adjustmentsLocked = !workoutStarted || !!manualSet || work?.phase === 'work'
  const navigationLocked = sessionReadOnly || !workoutStarted || !!manualSet || ['work', 'rest', 'confirmation'].includes(work?.phase)
  const navigateExercise = index => {
    if (navigationLocked || index < 0 || index >= A.entries.length || index === cur) return
    if (work?.phase === 'done') useUI.getState().stopWork()
    update(s => { if (s.active) s.active.cur = index })
  }
  useEffect(() => {
    if (!manualSet) return
    const entry = A.entries[manualSet.entryIdx]
    // Navigation and structural edits cancel execution rather than completing a different row.
    if (manualSet.sessionId !== `${A.id}:${A.start}` || manualSet.entryIdx !== cur
      || entry?.id !== manualSet.exerciseId || !entry?.sets[manualSet.setIdx] || entry.sets[manualSet.setIdx].done) stopManualSet()
  }, [A.id, A.start, A.entries, cur, manualSet, stopManualSet])
  const queueActive = (kind = 'set_upserted') => {
    const store = useStore.getState()
    const active = store.S.active
    if (active && store.queueSessionOperation) void store.queueSessionOperation({ kind, payload: { active } })
  }
  const beginExecution = () => {
    update(s => {
      if (s.active && !s.active.start) s.active = startSessionExecution(s.active)
    })
    queueActive()
  }
  const confirmSelection = () => {
    const active = useStore.getState().S.active
    if (!active || active.id !== A.id || active.start) return
    queueHeightBeforeConfirm.current = queueRef.current?.getBoundingClientRect().height ?? null
    update(s => { s.active = confirmFlexSelection(s.active) })
    trackInsight('flex_adjustment_completed',{flow:'flex',journey_id:A.id,action:'confirm',outcome:'local_applied'})
    setQueueOpen(false)
    beginExecution()
  }
  const openDurationSheet = (changing = false) => {
    const current = useStore.getState().S.active
    if (!current || current.id !== A.id || current.start) return
    trackInsight('flex_adjustment_started',{flow:'flex',journey_id:A.id,action:'review'})
    const preferred = getPreferredWorkoutMinutes(S.profile)
    useUI.getState().openSheet(close => <WorkoutDurationSheet preferredMinutes={preferred} initialMinutes={current.flex?.targetMinutes ?? preferred} close={close} onConfirm={minutes => {
      const fresh = useStore.getState().S.active
      if (!fresh || fresh.id !== A.id || fresh.start || (fresh.flex && !changing)) return
      if (changing && fresh.flex?.targetMinutes === minutes) return
      trackInsight('flex_adjustment_started',{flow:'flex',journey_id:A.id,action:'duration_selection',step:minutes<=30?'duration_short':minutes<=60?'duration_medium':'duration_long'})
      const flex = createFlexSelection(fresh, minutes, preferred, { restSec: S.restSec, goal: S.profile?.goal })
      if (changing && fresh.entries.length) flex.phase = 'review'
      update(s => { if (s.active?.id === A.id) s.active.flex = flex })
      if (flex.phase === 'confirmed') { trackInsight('flex_adjustment_completed',{flow:'flex',journey_id:A.id,action:'confirm',outcome:'local_applied'}); beginExecution() }
      else setQueueOpen(true)
    }} />)
  }
  const startWorkout = () => {
    const current = useStore.getState().S.active
    if (!current || current.id !== A.id || current.start) return
    if (current.flex?.phase === 'review') { setQueueOpen(true); return }
    if (current.flex?.phase === 'confirmed') { beginExecution(); return }
    openDurationSheet()
  }
  const progressHighWater = useRef(A.entries.map(e => e.sets.filter(s => s.done).length))
  // The marks are index-keyed, and removing an exercise shifts every index above it down
  // (removeActiveExercise splices). Re-baseline whenever the list length changes, otherwise a
  // shifted exercise inherits its predecessor's mark and its real progress reads as a re-check.
  useEffect(() => {
    progressHighWater.current = A.entries.map(e => e.sets.filter(s => s.done).length)
  }, [A.entries, A.entries.length])


  const total = A.entries.reduce((n, e) => n + e.sets.length, 0)
  const done = setsDoneActive(A)
  const completedExercises = A.entries.filter(entry => entry.sets.length && entry.sets.every(set => set.done)).length
  const allExercisesDone = A.entries.length > 0 && completedExercises === A.entries.length
  const applySuggestedProgression = () => {
    update(s => {
      if (!s.active?.assignmentId || setsDoneActive(s.active)) return
      const routine = s.routines.find(item => item.id === s.active.routineId)
      s.active.entries.forEach(entry => {
        const plan = nextPrescription(s, { ...entry.target, id: entry.id }, routine)
        entry.plan = plan
        entry.sets = applyPrescription(entry.sets, plan)
      })
      s.active.progressionApplied = true
    })
    queueActive()
  }

  const mutEntry = (idx, fn) => {
    update(s => { fn(s.active.entries[idx]) }, true)
    queueActive()
  }
  // Clearing an optional field drops the key rather than storing null, so a set only carries
  // what was actually logged — in the session, in history and in a backup.
  const setField = (idx, i, field, v) => {
    const ui = useUI.getState()
    if (ui.manualSet || ui.work?.phase === 'work') return
    mutEntry(idx, e => {
      if (v == null) delete e.sets[i][field]; else e.sets[i][field] = v
      // Changing a weight cascades to the following sets of the same phase, so a
      // heavier bar carries through the set instead of retyping every row.
      if (field === 'w') {
        e.sets = cascadeWeight(e.sets, i, v)
      }
    })
  }
  const modeAt = idx => modeOf({ ...(A.entries[idx].target || {}), id: A.entries[idx].id })
  const addSet = idx => mutEntry(idx, e => {
    const l = e.sets[e.sets.length - 1]
    const m = modeOf({ ...(e.target || {}), id: e.id })
    if (m === 'cardio') e.sets.push({ min: l ? l.min : (e.target.min || 20), speed: l ? l.speed : (e.target.speed || 8), done: false })
    else if (m === 'time') e.sets.push({ sec: l ? l.sec : (e.target.sec || 45), w: l ? (l.w || 0) : (e.target.weight || 0), done: false })
    else e.sets.push({ w: l ? l.w : 0, r: l ? l.r : e.target.reps, done: false })
  })
  const reshapeEntry = (idx, fn) => {
    useUI.getState().stopManualSet()
    useUI.getState().stopWork()
    mutEntry(idx, fn)
    const entry = useStore.getState().S.active?.entries[idx]
    if (entry) progressHighWater.current[idx] = entry.sets.filter(set => set.done).length
  }
  const removeSet = idx => reshapeEntry(idx, e => { if (e.sets.length > 1) e.sets.pop() })
  const addWarmup = idx => reshapeEntry(idx, e => {
    const m = modeOf({ ...(e.target || {}), id: e.id })
    e.sets = insertWarmupRow(e.sets, m, e.target || {})
  })
  const removeSetAt = (idx, i) => reshapeEntry(idx, e => { e.sets = removeRowAt(e.sets, i) })
  const pairAt = (first, second) => {
    update(s => { s.active.entries = pairAdjacent(s.active.entries, first, second) })
    queueActive()
  }
  const unpairAt = idx => {
    update(s => { s.active.entries = unpairSuperset(s.active.entries, idx) })
    queueActive()
  }
  const onPairPrev = !isSuperset && cur > 0 ? () => pairAt(cur - 1, cur) : null
  const onPairNext = !isSuperset && cur < A.entries.length - 1 ? () => pairAt(cur, cur + 1) : null

  const applyLastValues = idx => {
    const current = useStore.getState().S.active?.entries?.[idx]
    if (!current) return
    const previous = lastEntryFor(useStore.getState().S, current.id)
    if (!previous) return
    const mode = modeOf({ ...(current.target || {}), id: current.id })
    mutEntry(idx, entry => { entry.sets = applyPreviousSetValues(entry.sets, previous.sets, mode) })
    useUI.getState().toast(t('Previous values applied'))
  }

  const addExerciseFlow = () => exercisePicker(ex => {
    const routine = S.routines.find(r => r.id === A.routineId)
    const freestyle = !A.routineId
    const seed = freestyle ? freestyleConfig(S, { id: ex.id, ...defaultConfig(ex.id) }) : null
    exConfigSheet(ex, null, cfg => {
      update(s => {
        const full = { ...cfg, id: ex.id }
        const plan = freestyle ? null : nextPrescription(s, full, s.routines.find(r => r.id === s.active.routineId))
        const sets = buildSets(s, full, freestyle ? { preferLast: true } : undefined)
        s.active.entries.push(snapshotSessionExercise({ id: ex.id, target: { ...cfg }, plan, sets: freestyle ? sets : applyPrescription(sets, plan) }, ex))
        s.active.cur = s.active.entries.length - 1
      })
      queueActive('exercise_added')
    }, null, routine, seed)
  })

  const editExercise = idx => {
    if (navigationLocked || adjustmentsLocked) return
    const active = useStore.getState().S.active
    const entry = active?.entries[idx]
    if (!entry || active.id !== A.id) return
    const fingerprint = JSON.stringify(active.entries)
    const workRows = entry.sets.filter(set => !isWarmupRow(set))
    const row = workRows.find(set => !set.done) || workRows[0] || {}
    const seed = { ...entry.target, mode: modeOf({ ...entry.target, id: entry.id }), sets: workRows.length || 1,
      reps: row.r ?? entry.target?.reps, weight: row.w ?? entry.target?.weight,
      sec: row.sec ?? entry.target?.sec, min: row.min ?? entry.target?.min, speed: row.speed ?? entry.target?.speed }
    exConfigSheet(exOr(entry.id), seed, cfg => {
      const live = useStore.getState().S.active
      const ui = useUI.getState()
      if (!live || live.id !== active.id || JSON.stringify(live.entries) !== fingerprint
        || ui.manualSet || ['work', 'rest'].includes(ui.work?.phase)) {
        ui.toast('Este exercício mudou. Abra o editor novamente.')
        return
      }
      ui.stopWork()
      update(state => { state.active.entries[idx] = editSessionExercise(state.active.entries[idx], cfg) })
      queueActive()
    }, null, null, null, t('Save'))
  }

  const openReplacementPicker = idx => exercisePicker(ex => {
    const live = useStore.getState().S
    const previous = live.active?.entries?.[idx]
    if (!previous) return
    const workSets = (previous.sets || []).filter(set => !isWarmupRow(set))
    const remaining = workSets.filter(set => !set.done).length
    const seed = {
      ...freestyleConfig(live, { id: ex.id, ...defaultConfig(ex.id) }),
      sets: Math.max(1, remaining || workSets.length || 1),
    }
    exConfigSheet(ex, null, cfg => {
      useUI.getState().stopManualSet()
      useUI.getState().stopWork()
      let replaced = false
      update(s => {
        if (!s.active?.entries?.[idx]) return
        const full = { ...cfg, id: ex.id }
        const replacement = snapshotSessionExercise({
          id: ex.id,
          target: { ...cfg },
          plan: null,
          sets: buildSets(s, full, { preferLast: true }),
        }, ex)
        const result = replaceSessionExercise(s.active.entries, idx, replacement)
        s.active.entries = result.entries
        cleanupSg(s.active.entries)
        s.active.cur = result.replacementIndex
        replaced = true
      })
      if (replaced) useUI.getState().toast(t('Exercise replaced'))
      if (replaced) queueActive()
    }, null, null, seed, t('Replace'))
  }, { closeOnPick: true, title: t('Replace exercise'), excludeIds: [A.entries[idx]?.id].filter(Boolean) })

  const replaceExercise = idx => {
    if (A.entries[idx]) openReplacementPicker(idx)
  }

  // Remove a whole exercise from the session. The confirmation always asks first; in a
  // superset it asks WHICH exercise of the group to remove.
  const removeExercise = removeActiveExercise
  const confirmRemoveExercise = idx => {
    const e = A.entries[idx]
    if (!e) return
    const hasDone = (e.sets || []).some(s => s.done)
    confirmSheet({
      title: t('Remove {0}?', exOr(e.id).n),
      message: hasDone
        ? t('The sets you logged for this exercise in this session will be lost.')
        : t('This removes the exercise from your current session.'),
      confirmText: t('Remove'), danger: true, onConfirm: () => removeExercise(idx)
    })
  }
  const removeExerciseSheet = () => {
    if (unit.length > 1) {
      useUI.getState().openSheet(close => (
        <div>
          <h3>{t('Remove exercise')}</h3>
          <div className="muted small" style={{ marginBottom: 12 }}>{t('Which exercise in this superset do you want to remove?')}</div>
          <div className="list">
            {unit.map(idx => <div key={idx} className="item" onClick={() => { close(); confirmRemoveExercise(idx) }}>
              <div className="grow"><div className="tt">{exOr(A.entries[idx]?.id).n}</div></div>
              <Icon name="chevronRight" />
            </div>)}
          </div>
        </div>
      ))
    } else confirmRemoveExercise(cur)
  }

  // A timed set is held, not typed. The work timer records what was actually held — an early
  // finish logs 0:38 of a 0:45 target rather than crediting the full prescription — and then
  // checks the set off through the normal path, so rest, supersets and the finish prompt all
  // behave exactly as they do for a reps set.
  useEffect(() => {
    const recovered = useUI.getState().work
    if (recovered?.phase !== 'confirmation' || recovered.sessionId !== A.id || recovered.sessionStart !== A.start) return
    const { entryIdx, setIdx, exerciseId } = recovered
    const entry = A.entries[entryIdx]
    if (entry?.id !== exerciseId || !entry.sets[setIdx] || entry.sets[setIdx].done) { useUI.getState().stopWork(); return }
    return useUI.getState().bindWorkCompletion(recovered.timerId, elapsed => {
      const active = useStore.getState().S.active
      if (active?.id !== recovered.sessionId || active.start !== recovered.sessionStart || active.entries[entryIdx]?.id !== exerciseId || active.entries[entryIdx].sets[setIdx]?.done) return
      mutEntry(entryIdx, item => { item.sets[setIdx].sec = elapsed })
      toggle(entryIdx, setIdx)
    })
  // The callback must use the current confirmed session; it is never persisted.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [work?.timerId, work?.phase, A.id, A.start])
  const startTimed = (idx, i) => {
    const e = A.entries[idx]
    const isLastSet = !e.sets.slice(i + 1).some(s => !s.done)
    useUI.getState().startWork(e.sets[i].sec || 45, exOr(e.id).n, elapsed => {
      mutEntry(idx, en => { en.sets[i].sec = elapsed })
      if (!useStore.getState().S.active.entries[idx].sets[i].done) toggle(idx, i)
    }, { entryIdx: idx, setIdx: i, isLastSet })
  }

  const toggle = (idx, i) => {
    const runningManualSet = useUI.getState().manualSet
    const completesManualSet = runningManualSet?.sessionId === `${A.id}:${A.start}` && runningManualSet.entryIdx === idx && runningManualSet.setIdx === i
    useUI.getState().stopManualSet(completesManualSet)
    const m = modeAt(idx)
    const cardioEntry = m === 'cardio'
    const isLastUnit = unitIdx >= units.length - 1
    let askTop = false, exJustDone = false, workoutDone = false, checked = false
    mutEntry(idx, e => {
      e.sets[i].done = !e.sets[i].done
      checked = e.sets[i].done
      if (e.sets[i].done) {
        beep(S.sound, 1040, 0.12); vibrate(30)
        const unitDone = unit.every(ui => (ui === idx ? e : A.entries[ui]).sets.every(x => x.done))
        if (unitDone && isLastUnit) workoutDone = true      // last exercise's last set → done
        // Only loaded reps training has a "working weight" worth confirming — a bodyweight
        // plank has nothing to put in that slider, and neither does a set of push-ups
        // (issue #32: the fewest taps that still record what happened).
        const loaded = m === 'reps' && !(isBw({ ...(e.target || {}), id: e.id }) && !e.sets.some(x => x.w > 0))
        if (e.sets.every(x => x.done)) { exJustDone = true; if (loaded && !e.asked) { e.asked = true; askTop = true } }
      }
    })
    const triggerFinishAction = () => {
      if (askTop) topWeightSheet(idx)
      else if (workoutDone) workoutCompleteSheet()
      else if (exJustDone && cardioEntry) useUI.getState().toast(t('Cardio logged'))
      else if (exJustDone && m === 'time') useUI.getState().toast(t('Hold logged'))
    }

    // Only progress beyond this exercise's high-water mark may navigate or change rest. This
    // prevents an uncheck/re-check of finished work from replaying the flow side effects.
    const fresh = useStore.getState().S.active
    if (fresh && checked && fresh.entries[idx]) {
      const progress = setProgressHighWater(fresh.entries[idx], progressHighWater.current[idx] || 0)
      progressHighWater.current[idx] = progress.highWater
      if (!progress.isNew) return

      const freshUnits = supersetUnits(fresh.entries)
      const freshUnit = freshUnits.find(u => u.includes(idx))
      const freshUnitIdx = freshUnits.indexOf(freshUnit)
      const freshLastUnit = freshUnitIdx >= freshUnits.length - 1
      const freshUnitDone = freshUnit?.every(ui => fresh.entries[ui].sets.every(x => x.done))
      const restSeconds = fresh.entries[idx].target?.rest ?? S.restSec

      // The final set ends the session immediately. A rest timer here obscures the finish action
      // and asks the user to wait even though there is no next set or exercise.
      if (freshUnitDone && freshLastUnit) {
        triggerFinishAction()
        return
      }

      // Singleton units are ordinary exercises: start rest timer and display completion sheet AFTER rest ends
      if (freshUnitDone) {
        startRest(restSeconds, () => {
          if (!freshLastUnit && !askTop) {
            const nextUnit = freshUnits[freshUnitIdx + 1]
            if (nextUnit?.length) update(s => { if (s.active) s.active.cur = nextUnit[0] })
          }
          triggerFinishAction()
        })
        return
      }
      if (!freshUnit || freshUnit.length <= 1) {
        startRest(restSeconds)
        return
      }

      const step = supersetFlowStep(fresh.entries, freshUnit, idx)
      if (!step) return
      if (step.unitDone) {
        startRest(restSeconds, () => {
          if (!freshLastUnit) {
            const nextUnit = freshUnits[freshUnitIdx + 1]
            // The top-weight sheet's explicit "Just close" path owns the choice not to advance.
            if (!askTop && nextUnit?.length) update(s => { if (s.active) s.active.cur = nextUnit[0] })
          }
          triggerFinishAction()
        })
      } else {
        if (step.nextIdx != null) update(s => { if (s.active) s.active.cur = step.nextIdx })
        if (step.roundDone) startRest(restSeconds)
      }
    } else if (!checked) {
      stopRest(false)
    }
  }

  return <div className="narrow active-workout workout-player-page page-scenery">
    {sessionReadOnly && <p role="status">{t('Another tab is controlling this workout. Close it and return here to continue.')}</p>}
    <div className="workout-session-bar">
      <div className="hdr workout-session-header">
        <div className="workout-session-title"><strong>{A.name}</strong><span>{t('{0} sets', done + '/' + total)}</span></div>
        <button className="iconbtn" aria-label={t('Discard')} onClick={() => confirmSheet({ title: t('Discard workout?'), message: t('The sets you logged in this session will be lost.'), confirmText: t('Discard'), danger: true, onConfirm: () => { abandonWorkout(); nav('/home') } })}><Icon name="xmark" /></button>
      </div>
    </div>

    {A.entries.length ? <>
      {isSuperset && <div className="wp-superset-context">
        <div className="ss-hd"><Icon name="link" /><span>{t('Superset · do these back-to-back, rest when done')}</span></div>
        <div className="wp-superset-members">{unit.map(idx => <button type="button" key={idx} disabled={navigationLocked} aria-current={cur === idx ? 'step' : undefined} onClick={() => navigateExercise(idx)}>{exerciseName(exOr(A.entries[idx].id))}</button>)}</div>
      </div>}
      <div ref={stageRef} tabIndex={-1} className={'workout-unit-stage' + (isSuperset ? ' ss-ex' : '')} data-exidx={cur}>
        <WorkoutExercisePlayer entryIdx={cur} locked={sessionReadOnly || !workoutStarted} onStartWorkout={startWorkout}
          onToggle={i => toggle(cur, i)} onField={(i, f, v) => setField(cur, i, f, v)} onStartTimed={i => startTimed(cur, i)}
          onAddSet={() => addSet(cur)}
          onPrevious={() => navigateExercise(cur - 1)} onNext={() => navigateExercise(cur + 1)} previousDisabled={navigationLocked || cur === 0} nextDisabled={navigationLocked || cur === A.entries.length - 1}
          exerciseDots={<div className="wp-exercise-dots" aria-label={t('Exercises')}>{A.entries.map((entry, idx) => <button type="button" key={idx} className={'wp-exercise-dot' + (entry.sets.length && entry.sets.every(set => set.done) ? ' is-done' : '')}
            aria-label={`${idx + 1}. ${exerciseName(exOr(entry.id))}`} aria-current={idx === cur ? 'step' : undefined} disabled={navigationLocked} onClick={() => navigateExercise(idx)} />)}</div>}
          queueDetails={A.entries.length > 0 && <AnimatedDetails elementRef={queueRef} initialHeightRef={queueHeightBeforeConfirm} open={queueOpen} onOpenChange={setQueueOpen} onExpanded={() => { if (reviewing && !queueRef.current?.contains(document.activeElement)) queueRef.current?.scrollIntoView?.({ block: 'nearest', behavior: reducedMotion ? 'instant' : 'smooth' }) }} className={'wp-queue-details' + (reviewing ? ' is-flex-review' : '')}><summary><span>{t('Exercises')}</span><span className={'fpp-flex-estimate' + (overTime ? ' is-over' : '')}>{selectedCount}{A.flex?.outline?.length ? ` de ${A.flex.outline.length}` : ''} exercícios · {estimatedMinutes} min</span></summary><div className="workout-exercise-rail" aria-label={t('Exercises')}>
            {reviewing ? A.entries.map((entry, index) => {
              const selected = A.flex.outline[index]?.selected
              const group = units.find(indices => indices.includes(index)) || [index]
              const lastSelectedGroup = selected && selectedCount === group.length
              return <div key={A.flex.outline[index].key} className={'workout-exercise-tab fpp-flex-exercise' + (selected ? ' is-selected' : ' is-omitted')}>
                <div className="fpp-flex-preview" aria-hidden="true">{hasExercise3d(exOr(entry.id))
                  ? <ExerciseMedia3D ex={exOr(entry.id)} mode="fixed" variant="preview" decorative playing={animatePreviews && queueOpen} fallback={<ExerciseGuideAnimation ex={exOr(entry.id)} playing={animatePreviews && queueOpen} fallback={<ExerciseSpriteThumb ex={exOr(entry.id)} />} />} />
                  : !reducedMotion && hasExerciseGuideAsset(exOr(entry.id))
                    ? <ExerciseGuideAnimation ex={exOr(entry.id)} playing={animatePreviews && queueOpen} fallback={<ExerciseSpriteThumb ex={exOr(entry.id)} />} />
                    : <ExerciseSpriteThumb ex={exOr(entry.id)} />}</div>
                <b>{exerciseName(exOr(entry.id))}</b>
                <small>{entry.sets.length} {t("sets")}{group.length > 1 ? ' · Supersérie' : ''}</small>
                <button type="button" className="fpp-flex-toggle" aria-pressed={!!selected} disabled={lastSelectedGroup} aria-label={`${selected ? 'Retirar' : 'Incluir'} ${exerciseName(exOr(entry.id))}${group.length > 1 ? ' e supersérie' : ''}`} onClick={() => update(s => { if (s.active?.id === A.id) s.active.flex = toggleFlexSelection(s.active, index, { restSec: s.restSec }) })}>
                  {selected ? 'Selecionado' : 'Retirado pelo tempo'}
                </button>
              </div>
            }) : units.flatMap((indices, index) => indices.map(entryIndex => {
              const entry = A.entries[entryIndex]
              const entryDone = entry.sets.length > 0 && entry.sets.every(set => set.done)
              const doneSets = entry.sets.filter(set => set.done).length
              return <div key={entryIndex} className="workout-exercise-queue-item">
                {entryIndex === cur && <button type="button" className="workout-exercise-edit" disabled={navigationLocked || adjustmentsLocked} aria-label={`${t('Edit')} ${exerciseName(exOr(entry.id))}`} title={t('Edit')} onClick={() => editExercise(entryIndex)}><Icon name="pencil" /></button>}
                <button type="button" className={'workout-exercise-tab' + (entryIndex === cur ? ' is-active' : '') + (entryDone ? ' is-done' : '')}
                disabled={navigationLocked} aria-current={entryIndex === cur ? 'step' : undefined}
                onClick={() => navigateExercise(entryIndex)}>
                {queueOpen && hasExercise3d(exOr(entry.id))
                  ? <span className="thumb workout-queue-preview" aria-hidden="true"><ExerciseMedia3D ex={exOr(entry.id)} mode="fixed" variant="preview" decorative playing={animatePreviews && queueOpen} fallback={<ExerciseGuideAnimation ex={exOr(entry.id)} playing={animatePreviews && queueOpen} fallback={<ExerciseSpriteThumb ex={exOr(entry.id)} />} />} /></span>
                  : queueOpen && !reducedMotion && hasExerciseGuideAsset(exOr(entry.id))
                    ? <span className="thumb workout-queue-preview" aria-hidden="true"><ExerciseGuideAnimation ex={exOr(entry.id)} playing={animatePreviews && queueOpen} fallback={<ExerciseSpriteThumb ex={exOr(entry.id)} />} /></span>
                    : <ExerciseSpriteThumb ex={exOr(entry.id)} />}
                <b>{exerciseName(exOr(entry.id))}</b>
                <small>{entry.sets.length} séries · {doneSets}/{entry.sets.length}{indices.length > 1 ? ` · Supersérie ${index + 1}` : ''}</small>
              </button></div>
            }))}
            {!reviewing && <div className="workout-exercise-queue-actions"><button type="button" className="workout-exercise-add" disabled={adjustmentsLocked} aria-label={t('Add exercise')} onClick={addExerciseFlow}><Icon name="plus" /></button>
            <button type="button" className="workout-exercise-add workout-exercise-remove" disabled={navigationLocked || adjustmentsLocked} aria-label={t('Remove exercise')} onClick={removeExerciseSheet}><Icon name="minus" /></button></div>}
          </div>
          {!reviewing && A.flex?.outline?.some(item => !item.selected) && <div className="fpp-flex-omitted-summary"><small>Retirados pelo tempo</small>{A.flex.outline.filter(item => !item.selected).map(item => <span key={item.key}>{item.name || exerciseName(exOr(item.exerciseId))} · {item.sets} {t("sets")}</span>)}</div>}
          {reviewing && <div className="fpp-flex-confirm">
            <div className="fpp-flex-duration"><span>Tempo escolhido: {A.flex.targetMinutes} min</span><Button size="sm" variant="ghost" onClick={() => openDurationSheet(true)}>Alterar tempo</Button></div>
            {!reducedMotion && <Button size="sm" variant="ghost" aria-pressed={animatePreviews} onClick={() => setAnimatePreviews(value => !value)}>{animatePreviews ? 'Pausar animações' : 'Animar exercícios'}</Button>}
            <Button variant="primary" disabled={!selectedCount} onClick={confirmSelection}>Confirmar treino</Button>
          </div>}
          </AnimatedDetails>} />
      </div>
    </> : <div className="empty"><div className="ico"><Icon name="shuffle" /></div>{t('Freestyle workout — add your first exercise.')}</div>}

    {!A.entries.length && <Button variant="primary" onClick={addExerciseFlow} icon="plus">{t('Add exercise')}</Button>}
    {!A.entries.length && !A.start && <Button onClick={startWorkout}>{t("Começar treino")}</Button>}
    {A.entries.length > 0 && <AnimatedDetails className="workout-tools" key={`${A.id}:${unit.join('-')}`}>
      <summary className="workout-tools-toggle"><Icon name="wrench" /><span>{t('Workout adjustments')}</span></summary>
      <div className="workout-tools-content">
        {unit.map((idx, num) => <div key={idx}>
          {num > 0 && <div className="workout-tool-divider" />}
          <ExerciseAdjustments entryIdx={idx} locked={adjustmentsLocked}
            onAddSet={() => addSet(idx)} onRemoveSet={() => removeSet(idx)} onAddWarmup={() => addWarmup(idx)} onRemoveSetAt={i => removeSetAt(idx, i)}
            onUseLast={() => applyLastValues(idx)} onReplace={() => replaceExercise(idx)} onPairPrev={onPairPrev} onPairNext={onPairNext} />
        </div>)}
        <div className="workout-tool-divider" />
        <div className="workout-tool-actions">
          {A.assignmentId && !done && !A.progressionApplied && <Button size="sm" variant="ghost" disabled={adjustmentsLocked} onClick={applySuggestedProgression}>{t('Aplicar progressão sugerida')}</Button>}
          {isSuperset && <Button size="sm" variant="ghost" icon="link" disabled={adjustmentsLocked} onClick={() => unpairAt(cur)}>{t('Unpair')}</Button>}
          <Button size="sm" variant="ghost" icon="minus" className="workout-danger-action" disabled={adjustmentsLocked} onClick={removeExerciseSheet}>{t('Remove exercise')}</Button>
        </div>
      </div>
    </AnimatedDetails>}
    <section className="workout-session-footer" aria-label={t('Workout summary')}>
      <AnimatedDetails className="wp-session-details"><summary>{t('Workout summary')}</summary><div className="workout-progress-summary">
        <h2>{t('Workout summary')}</h2>
        <p><span>{t('{0} sets', done + '/' + total)}</span><span>{t('{0} exercises', completedExercises + '/' + A.entries.length)}</span></p>
      </div></AnimatedDetails>
      <div className="workout-primary-action">
        <Button variant={allExercisesDone ? 'primary' : 'ghost'} icon={allExercisesDone ? 'flag' : 'check'} onClick={finishWorkout}>
          {allExercisesDone ? t('Finish workout') : t('Finish workout early')}
        </Button>
      </div>
    </section>
  </div>
}

export default function Workout() {
  const active = useStore(s => s.S.active)
  return active ? <ActiveWorkout /> : <StartChooser />
}
