import { canWriteActiveSession } from './lib/active-session-writer.js'
import { storageKeyForScope } from './lib/local-state-scope.js'
import { resolvePeriodizedPlan } from './lib/training-periodization-core.js'
import { beginPersonalRoutineJourney } from './lib/insights-journeys.js'
import { appErrorMessage } from './lib/app-errors.js'
import ExerciseSpriteThumb from './components/ExerciseSpriteThumb.jsx'
import ExerciseMuscleThumb from './components/ExerciseMuscleThumb.jsx'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useStore } from './store/useStore.js'
import { useUI } from './store/useUI.js'
import { EXDB, EXIDX, BODYPARTS, isCardio, isBodyweightEq, allExercises, equipmentOf, smOf, exerciseName, exerciseSearchText, isAvailableExercise, isPendingExercise, UNAVAILABLE_EXERCISE_MESSAGE } from './lib/exercises.js'
import { fmtDate, fmtHistoryDate, fmtNum, fmtTrainingVolume, fmtDur, durPart, todayISO, isoOf, uid, routineId, exCount, DAYN, MONTHS_LONG, sentenceCase, workoutDuration } from './lib/format.js'
import { lastEntryFor, bestWeightFor, buildSets, effectiveRoutineId, workoutVolume, setsDone, setsDoneActive, lastBW, supersetUnits, unitOf, setLabel, defaultConfig, cleanupSg, modeOf, exerciseDefaultMode, effortOf, isBw, isPerSide, sideReps, suggestedWeightFor } from './lib/history.js'
import { shouldWeighBeforeWorkout, hasWeighedToday } from './lib/ux.js'
import { beep } from './lib/sound.js'
import { t, instrFor, getLang, INSTR_LANGS } from './lib/i18n.js'
import { nav } from './lib/nav.js'
import { ensureStarterRoutines, routineName } from './lib/starter.js'
import { cycleNeighborIndex, neighborIndexOf } from './lib/exercise-neighbors.js'
import { hasExerciseGuideAsset } from './lib/exercise-guide-assets.js'
import Media, { Thumb } from './components/Media.jsx'
import ExerciseGuideAnimation from './components/ExerciseGuideAnimation.jsx'
import ExerciseMedia3D from './features/exercise-3d/ExerciseMedia3D.jsx'
import { hasExercise3d } from './features/exercise-3d/catalog.js'
import Stepper from './components/Stepper.jsx'
import Icon from './components/Icon.jsx'
import MetricInfoButton from './components/MetricInfoButton.jsx'
import { ActionGroup, Button, Slider, Switch, Segmented, SelectRow, Row } from './components/ui.jsx'
import { glyphOf, GLYPH_GROUPS, DEFAULT_GLYPH } from './lib/glyphs.js'
import RoutineMuscleThumb from './components/RoutineMuscleThumb.jsx'
import WorkoutMuscleThumb from './components/WorkoutMuscleThumb.jsx'
import { exerciseMuscleSnapshot } from './lib/muscles.js'
import { parseImport, mergeImport } from './lib/import-csv.js'
import { buildPlanBundle, parsePlan, mergePlan, printPlan } from './lib/plan-share.js'
import { estimate1RM, best1RM, is1RMRecord, REP_CAP } from './lib/onerm.js'
import { nextPrescription, applyPrescription, policyFor, defaultIncrement, POLICIES_FOR, POLICY_NAME, POLICY_DESC, MAX_BW_SETS } from './lib/progression.js'
import { MOBILE, shareExport } from './lib/mobile.js'
import { buildCompletedWorkout } from './lib/finish-workout.js'
import { isWarmupRow } from './lib/workout-model.js'
import { syncProfileWeightFromBodyweight } from './lib/profile.js'
import { resetHistoricalSets, snapshotSessionExercise } from './lib/workout-session.js'
import { createTrainingComparison } from './lib/training-comparison.js'
import { getBrowserSupabaseClient } from './lib/supabase-client.js'
import { enqueueProfessionalEvent, flushProfessionalEvents } from './lib/professional-events.js'
import { assignedSessionEntries } from './lib/assigned-program.js'
import { isManagedPersonalizedRoutine, refreshManagedPersonalizedPlan } from './lib/personalized-plan.js'
import { getPreferredWorkoutMinutes } from './lib/workout-duration.js'
import { WorkoutShareModal } from './components/WorkoutShareModal.jsx'
import { trainingComparisonHref } from './components/training/TrainingComparisonPreview.jsx'
import { weeklyHref } from './lib/weekly-progress-format.js'
import { FppActionFeedback, FppStatusAnimation } from './components/FppFeedback.jsx'
import { fromDisplayMass, toDisplayMass } from './lib/mass.js'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)
const snd = () => S().sound
const requireLocalSave = () => {
  if (useStore.getState().persistence?.state === 'error') throw new Error(t('Não foi possível salvar neste dispositivo. Tente novamente.'))
}
const flushLocalSave = async () => {
  if (!(await useStore.getState().flushPersistence())) throw new Error(t('Não foi possível salvar neste dispositivo. Tente novamente.'))
}

// A local mutation can reach memory while its disk write fails. Keep its
// continuation until a retry saves that state; never apply the mutation twice.
function useLocalSheetSave(sheetId) {
  const locked = useRef(false)
  const pending = useRef(null)
  const [needsPersistence, setNeedsPersistence] = useState(false)
  const [error, setError] = useState('')
  const mounted = useRef(true)
  const scopeToken = useRef(useStore.getState().getScopeToken?.())
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; pending.current = null }
  }, [])
  const isLive = () => {
    const store = useStore.getState()
    const scopeOk = !scopeToken.current || !store.isScopeCurrent || store.isScopeCurrent(scopeToken.current)
    const sheetOk = !sheetId || useUI.getState().sheets.some(sheet => sheet.id === sheetId)
    return mounted.current && scopeOk && sheetOk
  }
  const complete = () => {
    const finish = pending.current
    pending.current = null
    try { if (isLive()) finish?.() }
    finally { locked.current = false }
  }
  const run = (mutate, onComplete) => {
    if (locked.current || !isLive()) return false
    locked.current = true
    setError('')
    if (pending.current) {
      return flushLocalSave().then(() => {
        if (!isLive()) { pending.current = null; locked.current = false; return false }
        return true
      }).catch(failure => { locked.current = false; throw failure })
    }
    try {
      const value = mutate?.()
      if (value === false || !mutate) { locked.current = false; return false }
      pending.current = () => onComplete?.(value)
      if (useStore.getState().persistence?.state === 'error') {
        setNeedsPersistence(true)
        requireLocalSave()
      }
      // On the native build the WebView mirror is the durable copy. Await the
      // real write before announcing success, while keeping the same retry path
      // if that write fails after the in-memory mutation.
      if (MOBILE) {
        return flushLocalSave().then(() => {
          if (!isLive()) { pending.current = null; locked.current = false; return false }
          return true
        }).catch(failure => {
          setNeedsPersistence(true)
          locked.current = false
          throw failure
        })
      }
      return true
    } catch (failure) { locked.current = false; throw failure }
  }
  return { run, complete, retry: () => run(), needsPersistence, error, onError: () => setError(t('Não foi possível salvar neste dispositivo. Tente novamente.')) }
}

/* ============================ custom confirm dialog ============================ */
function ConfirmDialog({ title, message, confirmText, cancelText, danger = undefined, onConfirm, close, sheetId }) {
  const inFlight = useRef(false)
  const retryPersistence = useRef(false)
  const mounted = useRef(true)
  const scopeToken = useRef(useStore.getState().getScopeToken?.())
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  const isLive = () => mounted.current
    && (!sheetId || ui().sheets.some(sheet => sheet.id === sheetId))
    && (!scopeToken.current || !useStore.getState().isScopeCurrent || useStore.getState().isScopeCurrent(scopeToken.current))
  const complete = () => {
    if (isLive()) close()
    inFlight.current = false
  }
  const confirm = () => {
    if (inFlight.current || !isLive()) return false
    inFlight.current = true
    setPending(true)
    setError('')
    const before = S()
    let completed = false
    let asynchronous = false
    const finish = result => {
      if (!isLive()) return false
      if (S() !== before && useStore.getState().persistence?.state === 'error') {
        // The mutation already reached memory. Retry durability without
        // deleting a second item or replaying an external request.
        retryPersistence.current = true
        requireLocalSave()
      }
      if (result === false) return false
      completed = true
      return result
    }
    const release = () => {
      if (!completed) { inFlight.current = false; setPending(false) }
    }
    try {
      const result = retryPersistence.current ? flushLocalSave() : onConfirm?.()
      if (result && typeof result.then === 'function') {
        asynchronous = true
        setPending(true)
        return Promise.resolve(result).then(finish).finally(release)
      }
      return finish(result)
    } finally {
      if (!asynchronous) release()
    }
  }
  return <div className="fpp-confirm-sheet">
    {title && <h3>{title}</h3>}
    <p className="fpp-confirm-message muted">{message}</p>
    {error && <FppActionFeedback state="error">{error}</FppActionFeedback>}
    <ActionGroup layout="stack" className="fpp-confirm-actions"><Button variant={danger ? 'danger' : 'primary'} intent={danger ? 'critical' : 'primary'} onAction={confirm} onSuccess={complete}
      loadingLabel={t('Processando…')} onError={() => setError(t('Não foi possível concluir a ação. Tente novamente.'))}>{confirmText || t('Confirm')}</Button>
    <Button variant="ghost" className="dim" activation="immediate" disabled={pending} onClick={close}>{cancelText || t('Cancel')}</Button></ActionGroup>
  </div>
}
// Themed replacement for window.confirm — callback-based (no blocking).
export function confirmSheet(opts) {
  let sheetId
  const handle = ui().openSheet((close, context) => <ConfirmDialog {...opts} close={close} sheetId={context?.id || sheetId} />, { kind: 'center' })
  sheetId = handle.id
  return handle
}

// The preference is already saved. Dismissal therefore keeps the prescription;
// only the explicit affirmative action may refit eligible automatic routines.
export function confirmWorkoutDurationRefit(previousMinutes, refit = refreshManagedPersonalizedPlan) {
  const state = S()
  const minutes = getPreferredWorkoutMinutes(state.profile)
  if (previousMinutes === minutes || useStore.getState().persistence?.state === 'error'
    || !(state.routines || []).some(routine => isManagedPersonalizedRoutine(routine) && routine.id !== state.active?.routineId)) return
  return confirmSheet({
    title: 'Readequar seus treinos?',
    message: `Seu tempo habitual foi alterado para ${minutes} minutos. Deseja ajustar também os treinos criados automaticamente pelo FPP para essa duração?`,
    cancelText: 'Manter meus treinos',
    confirmText: 'Readequar treinos',
    onConfirm: () => {
      // A later preference change must not authorize a refit for an older choice.
      if (getPreferredWorkoutMinutes(S().profile) !== minutes) return false
      update(current => refit(current))
      return true
    },
  })
}

/* ============================ starter plan ============================ */
export function loadStarterPlan() {
  update(st => {
    const routines = ensureStarterRoutines(st)
    // Only set days for the first three (Chest, Back, Legs) on Mon, Wed, Fri
    if (routines[0]) st.week[1] = routines[0].id
    if (routines[1]) st.week[3] = routines[1].id
    if (routines[2]) st.week[5] = routines[2].id
  })
  toast(t('Starter plan loaded'))
}

/* ============================ weight picker (shared: body weight + goal) ============================ */
// Fixed range, not a moving window — a window that resizes itself mid-drag (the previous
// attempt) makes the thumb's position unpredictable: every time it grows, everything already
// placed on it shifts toward one side. A static range never has that problem, at the cost of
// coarser precision per pixel — the +/- buttons cover exact values.
// The ceiling follows the profile's unit: 300 covers a body weight or a working weight in
// kg, but as pounds it cut off at 136 kg — below plenty of people's body weight, and well
// below an everyday squat.
const W_LO = 1
const wHi = unit => (unit === 'lb' ? 660 : 300)
const validInputWeight = (value, unit, allowZero = false) => Number.isFinite(value)
  && value >= fromDisplayMass(allowZero ? 0 : W_LO, unit) - 0.000001
  && value <= fromDisplayMass(wHi(unit), unit) + 0.000001
// Keep the usual tenth-kg precision without rounding a valid display-unit edge above its ceiling.
const roundedInputWeight = (value, unit) => Math.min(Math.round(value * 10) / 10, fromDisplayMass(wHi(unit), unit))
function WeightInput({ value = undefined, setValue, unit = undefined, allowZero = false }) {
  const [draft, setDraft] = useState(null)
  const minimum = allowZero ? 0 : W_LO
  const W_HI = wHi(unit)
  const clamp = x => Math.max(minimum, Math.min(W_HI, Math.round((x || 0) * 10) / 10))
  const shown = toDisplayMass(value, unit)
  const sv = Math.max(minimum, Math.min(W_HI, shown ?? minimum))
  const invalid = !validInputWeight(value, unit, allowZero)
  const onSlide = v => { setDraft(null); setValue(fromDisplayMass(clamp(v), unit)) }
  return <>
    <div className="bwstep">
      <button className="bw-pm" onClick={() => onSlide(shown - 0.1)} aria-label={t('Decrease by 0.1')}><Icon name="minus" /></button>
      <div className="bw-read"><input type="text" inputMode="decimal" aria-label={t('Weight ({0})', unit)}
        value={draft ?? (shown === null ? '' : fmtNum(shown))} aria-invalid={invalid || undefined} onFocus={event => event.target.select()}
        onChange={event => {
          const raw = event.target.value
          if (!/^\d*([.,]\d*)?$/.test(raw)) return
          setDraft(raw)
          const number = raw === '' || raw === '.' || raw === ',' ? null : Number(raw.replace(',', '.'))
          setValue(Number.isFinite(number) ? fromDisplayMass(number, unit) : null)
        }} onBlur={() => setDraft(null)} /><span className="u"> {unit}</span></div>
      <button className="bw-pm" onClick={() => onSlide(shown + 0.1)} aria-label={t('Increase by 0.1')}><Icon name="plus" /></button>
    </div>
    <div className="chips" style={{ justifyContent: 'center', margin: '8px 0' }}>
      <button className="chip" onClick={() => onSlide(shown - 1)}>−1</button>
      <button className="chip" onClick={() => onSlide(shown - 0.5)}>−0.5</button>
      <button className="chip" onClick={() => onSlide(shown + 0.5)}>+0.5</button>
      <button className="chip" onClick={() => onSlide(shown + 1)}>+1</button>
    </div>
    <Slider value={sv} min={minimum} max={W_HI} step={0.5} onChange={onSlide} />
    {invalid && <div className="small muted" role="alert">{t('Enter a valid weight')}</div>}
  </>
}

function MassStepper({ value = undefined, onChange = undefined, unit = undefined, step = undefined, ...props }) {
  const displayValue = toDisplayMass(value || 0, unit) || 0
  const displayStep = step ?? (unit === 'lb' ? 5 : 2.5)
  return <Stepper {...props} value={displayValue} step={displayStep} onChange={next => onChange(fromDisplayMass(next, unit))} />
}

/* ============================ body weight ============================ */
function BwSheet({ required = undefined, onDone = undefined, close, date = undefined, sheetId }) {
  const st = useStore(s => s.S)
  const action = useLocalSheetSave(sheetId)
  const unit = st.displayUnit || 'kg'
  const [selectedDate, setSelectedDate] = useState(date || todayISO())
  const existingForDate = st.bodyweight.find(b => b.d === selectedDate)
  const bw = existingForDate || lastBW(st)
  const sourceWeight = bw ? bw.w : (st.targetW || 70)
  const [v, setV] = useState(sourceWeight)
  const editedDate = useRef(null)
  useEffect(() => {
    if (editedDate.current === selectedDate) return
    editedDate.current = null
    setV(sourceWeight)
  }, [selectedDate, sourceWeight])
  const shiftDate = days => setSelectedDate(current => {
    const next = new Date(current + 'T12:00:00')
    next.setDate(next.getDate() + days)
    return isoOf(next)
  })
  const save = () => action.run(() => {
    if (!validInputWeight(v, unit)) { toast(t('Enter a valid weight')); return false }
    const n = roundedInputWeight(v, unit)
    if (!n || n <= 0) { toast(t('Enter a valid weight')); return false }
    update(s => {
      const iso = required ? todayISO() : selectedDate
      const ex = s.bodyweight.find(b => b.d === iso)
      if (ex) { ex.w = n; ex.t = Date.now() } else s.bodyweight.push({ d: iso, w: n, t: Date.now() })
      s.bodyweight.sort((a, b) => (a.d < b.d ? -1 : 1))
      syncProfileWeightFromBodyweight(s)
    })
    return n
  }, n => {
    close()
    onDone?.(n)
  })
  const recent = [...st.bodyweight].reverse().slice(0, 3)
  const delEntry = d => confirmSheet({title:t('Delete body weight?'),message:`${fmtDate(d,true)} · ${fmtNum(toDisplayMass(S().bodyweight.find(item=>item.d===d)?.w||0,unit))} ${unit}`,confirmText:t('Delete'),danger:true,onConfirm:async()=>{update(s=>{s.bodyweight=s.bodyweight.filter(item=>item.d!==d);syncProfileWeightFromBodyweight(s)});await flushLocalSave();return true}})
  return <>
    <fieldset disabled={action.needsPersistence} style={{ display: 'contents' }}>
    <h3>{required ? t('Quick check-in') : existingForDate ? t('Edit body weight') : t('Log body weight')}</h3>
    {required ? (
      <div className="muted small">{t('Slide or tap to set your weight — tracked before every workout so your curve stays honest.')}</div>
    ) : (
      <div className="bw-date-nav" aria-label={t('Weight date')}>
        <button className="iconbtn" onClick={() => shiftDate(-1)} aria-label={t('Previous day')} title={t('Previous day')}><Icon name="chevronLeft" /></button>
        <div className="bw-date-label">
          <strong>{selectedDate === todayISO() ? t('Today') : fmtDate(selectedDate, true)}</strong>
          <span>{selectedDate === todayISO() ? fmtDate(selectedDate, true) : selectedDate}</span>
        </div>
        <button className="iconbtn" disabled={selectedDate >= todayISO()} onClick={() => shiftDate(1)} aria-label={t('Next day')} title={t('Next day')}><Icon name="chevronRight" /></button>
      </div>
    )}
    <WeightInput key={`${selectedDate}:${unit}`} value={v} setValue={value => { editedDate.current = selectedDate; setV(value) }} unit={unit} />
    </fieldset>
    <div style={{ height: 14 }} />
    {action.error && <FppActionFeedback state="error">{action.error}</FppActionFeedback>}
    <Button feedback="persistence" variant="primary" onAction={action.needsPersistence ? action.retry : save} onSuccess={action.complete} onError={action.onError} loadingLabel={t('Salvando…')} successLabel={t('Saved')}>{action.needsPersistence ? t('Tentar novamente') : required ? t('Save & start workout') : t('Save')}</Button>
    {required && <>
      <div style={{ height: 8 }} /><Button variant="ghost" className="dim" activation="immediate" disabled={action.needsPersistence} onClick={() => { close(); onDone && onDone(null) }}>{t('Start without weighing in')}</Button>
      <div style={{ height: 2 }} /><Button variant="ghost" className="dim" activation="immediate" icon="reset" onClick={() => { close(); nav('/workout') }}>{t('Choose a different workout')}</Button>
    </>}
    {!required && recent.length > 0 && <>
      <h4 className="sec">{t('Recent weigh-ins')}</h4>
      <div className="list" style={{ gap: 0 }}>
        {recent.map(b => <div key={b.d} className="row between" style={{ padding: '9px 2px', borderBottom: '1px solid var(--sep)' }}>
          <span className="small muted">{fmtDate(b.d, true)}</span>
          <span className="row" style={{ gap: 12 }}><b>{fmtNum(toDisplayMass(b.w, unit))} {unit}</b>
            <button className="iconbtn" disabled={action.needsPersistence} style={{ width: 32, height: 30, borderRadius: 8, fontSize: 15, color: 'var(--red)' }} onClick={() => delEntry(b.d)} aria-label={t('Delete')}><Icon name="trash" /></button></span>
        </div>)}
      </div>
    </>}
  </>
}
export function bwSheet(opts = {}) {
  let sheetId
  const h = ui().openSheet((close, context) => <BwSheet {...opts} sheetId={context?.id || sheetId} close={close} />, { locked: !!opts.required })
  sheetId = h.id
  return h
}

/* ============================ import from another app ============================ */
// Shows what a parsed export would actually do before anything is written. An import is
// the one action where "just try it" is expensive — it's someone's entire training
// history — so the numbers, the unit conversion and the exercises we couldn't recognise
// are all on screen before the confirm button.
function ImportSummary({ parsed, close, sheetId }) {
  const action=useLocalSheetSave(sheetId)
  const st = useStore(s => s.S)
  const isBW = parsed.kind === 'bodyweight'
  const have = isBW
    ? parsed.bodyweight.filter(b => st.bodyweight.some(x => x.d === b.d)).length
    : parsed.workouts.filter(w => st.workouts.some(x => x.d === w.d)).length
  const fresh = (isBW ? parsed.bodyweight.length : parsed.workouts.length) - have

  const doImport=()=>action.run(()=>{let result;update(state=>{result=mergeImport(state,parsed)});return result},result=>{close();toast(isBW?t('{0} weigh-ins imported',result?.added):t('{0} workouts imported',result?.added))})

  return <>
    <h3>{parsed.source ? t('Import from {0}', parsed.source) : t('Import history')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>
      {parsed.from === parsed.to ? fmtDate(parsed.from, true) : fmtDate(parsed.from, true) + ' – ' + fmtDate(parsed.to, true)}
    </div>

    <div className="tiles" style={{ textAlign: 'left' }}>
      {isBW ? <>
        <div className="tile"><div className="l">{t('Weigh-ins')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.bodyweight.length}</div></div>
        <div className="tile"><div className="l">{t('New')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{fresh}</div></div>
      </> : <>
        <div className="tile"><div className="l">{t('Workouts')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.workouts.length}</div></div>
        <div className="tile"><div className="l">{t('Sets')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.sets}</div></div>
        <div className="tile"><div className="l">{t('Exercises matched')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.matched}</div></div>
        <div className="tile"><div className="l">{t('Added as your own')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.created}</div></div>
      </>}
    </div>

    {parsed.mixedUnits ? <div className="small" style={{ color: 'var(--yellow)', marginBottom: 10 }}>
      {t('The file mixes kg and lb — each set is converted to {0}.', 'kg')}
    </div> : parsed.converted ? <div className="small" style={{ color: 'var(--yellow)', marginBottom: 10 }}>
      {t('The file is in {0}; weights will be saved in {1}.', parsed.fileUnit, 'kg')}
    </div> : null}
    {!isBW && !parsed.fileUnit && !parsed.mixedUnits && <div className="small dim" style={{ marginBottom: 10 }}>
      {t('The file does not say which unit it uses — numbers are imported as they are.')}
    </div>}
    {have > 0 && <div className="small dim" style={{ marginBottom: 10 }}>
      {t('{0} days already have data here and will be left alone.', have)}
    </div>}
    {/* The file rated its sets. Say so: the column is off by default, so the ratings would
        otherwise arrive invisibly and look like they had been dropped. */}
    {!isBW && (parsed.rirSets + parsed.rpeSets) > 0 && <div className="small dim" style={{ marginBottom: 10 }}>
      {t(effortOf(st) === 'none'
        ? '{0} sets bring an {1} with them — switch on Effort per set in Settings to see it.'
        : '{0} sets bring an {1} with them.',
      parsed.rirSets || parsed.rpeSets, parsed.rirSets ? 'RIR' : 'RPE')}
    </div>}
    {!isBW && parsed.unmatchedNames.length > 0 && <>
      <h4 className="sec">{t('Not in the library — added as your own exercises')}</h4>
      <div className="mchips" style={{ marginBottom: 12 }}>
        {parsed.unmatchedNames.slice(0, 12).map(n => <span key={n} className="mchip capitalize">{n}</span>)}
        {parsed.unmatchedNames.length > 12 && <span className="mchip">+{parsed.unmatchedNames.length - 12}</span>}
      </div>
    </>}

    <>{action.error&&<FppActionFeedback state="error">{action.error}</FppActionFeedback>}</><Button feedback="persistence" variant="primary" onAction={action.needsPersistence?action.retry:doImport} onSuccess={action.complete} onError={action.onError} disabled={!fresh&&!action.needsPersistence}>
      {fresh ? t('Import') : t('Nothing new to import')}
    </Button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" activation="immediate" onClick={close}>{t('Cancel')}</Button>
  </>
}

/** Read a CSV/XML export, then show what it would do. */
export function importFromApp(file, onDone) {
  const rd = new FileReader()
  rd.onload = () => {
    let parsed
    try { parsed = parseImport(String(rd.result)) }
    catch (e) { toast(t('Could not read that file')); return }
    if (parsed.error === 'empty') { toast(t('That file is empty')); return }
    if (parsed.error) { toast(t("That file's columns aren't recognised — see the docs for supported apps.")); return }
    if (parsed.kind === 'bodyweight' ? !parsed.bodyweight.length : !parsed.workouts.length) {
      toast(t('Nothing to import from that file')); return
    }
    ui().openSheet((close,context) => <ImportSummary parsed={parsed} close={close} sheetId={context.id} />)
    onDone && onDone()
  }
  rd.onerror = () => toast(t('Could not read that file'))
  rd.readAsText(file)
}

/* ============================ target weight ============================ */
export function bwDeltaColor(delta, currentW) {
  if (!delta) return 'var(--label-2)'
  if (!S().targetW) return 'var(--label)'
  const up = S().targetW > currentW
  return (delta > 0) === up ? 'var(--acc)' : 'var(--red)'
}
function GoalSheet({ close, sheetId }) {
  const st = S()
  const action = useLocalSheetSave(sheetId)
  const bw = lastBW(st)
  const [v, setV] = useState(st.targetW || (bw ? bw.w : 70))
  const save = () => action.run(() => {
    if (!validInputWeight(v, st.displayUnit || 'kg')) { toast(t('Enter a valid weight')); return false }
    const n = roundedInputWeight(v, st.displayUnit || 'kg')
    if (!n || n <= 0) { toast(t('Enter a valid weight')); return false }
    update(s => { s.targetW = n })
    return n
  }, n => {
    close()
    const b = lastBW(S()); const unit = st.displayUnit || 'kg'
    toast(t('Goal set: {0}', fmtNum(toDisplayMass(n, unit)) + ' ' + unit) + (b ? ' (' + t('{0} to go', fmtNum(toDisplayMass(Math.abs(n - b.w), unit))) + ')' : ''))
  })
  return <>
    <h3>{t('Target weight')}</h3>
    <div className="muted small">{t('Your goal is drawn as a line through the weight charts, and gains/losses are colored by whether they move toward it.')}</div>
    <fieldset disabled={action.needsPersistence} style={{ display: 'contents' }}><WeightInput value={v} setValue={setV} unit={st.displayUnit || 'kg'} /></fieldset>
    <div style={{ height: 14 }} />
    {action.error && <FppActionFeedback state="error">{action.error}</FppActionFeedback>}
    <Button feedback="persistence" variant="primary" onAction={action.needsPersistence ? action.retry : save} onSuccess={action.complete} onError={action.onError} loadingLabel={t('Salvando…')} successLabel={t('Saved')}>{action.needsPersistence ? t('Tentar novamente') : t('Save goal')}</Button>
    {st.targetW && <><div style={{ height: 8 }} /><Button variant="danger" disabled={action.needsPersistence} onClick={() => confirmSheet({title:t('Remove goal?'),message:t('Your body weight history will be preserved.'),confirmText:t('Remove goal'),danger:true,onConfirm:async()=>{update(s=>{s.targetW=null});await flushLocalSave();close();toast(t('Goal removed'));return true}})}>{t('Remove goal')}</Button></>}
  </>
}
export const goalSheet = () => { let sheetId; const h = ui().openSheet((close, context) => <GoalSheet sheetId={context?.id || sheetId} close={close} />); sheetId = h.id; return h }

/* ============================ exercise detail ============================ */
// Estimated 1RM for one exercise (issue #18): what the log already implies, plus a calculator
// for a set you have not done — so the number is reachable before there is any history.
function OneRM({ ex }) {
  const st = useStore(s => s.S)
  const best = best1RM(st, ex.id)
  const [w, setW] = useState(best ? best.w : (st.exWeights[ex.id] || {}).w || suggestedWeightFor(st, ex.id))
  const [r, setR] = useState(best ? best.r : 5)
  const est = estimate1RM(w, r)
  const unit = st.displayUnit || 'kg'
  return <>
    <h4 className="sec">{t('Estimated 1RM')}</h4>
    {best && <div className="small" style={{ marginBottom: 8 }}>
      {t('From your log:')} <b className="accent">{fmtNum(toDisplayMass(best.est, unit))} {unit}</b>
      <span className="dim"> · {t('{0} × {1} on {2}', fmtNum(toDisplayMass(best.w, unit)) + ' ' + unit, best.r, fmtDate(best.d, true))}</span>
    </div>}
    <div className="row cfgrow" style={{ marginBottom: 10 }}>
      <MassStepper label={t('Weight ({0})', unit)} value={w} unit={unit} onChange={setW} />
      <Stepper label={t('Reps')} value={r} step={1} decimal={false} onChange={setR} />
    </div>
    <div className="row between" style={{ marginBottom: 4 }}>
      <span className="muted small">{t('Estimate')}</span>
      <b className="accent" style={{ fontSize: 20 }}>{est === null ? '—' : fmtNum(toDisplayMass(est, unit)) + ' ' + unit}</b>
    </div>
    <div className="small dim">{est === null
      ? t('Enter a weight and 1–{0} reps — beyond that an estimate is guesswork.', REP_CAP)
      : t('Epley formula — a calculation from one set, not a tested max.')}</div>
  </>
}

function ExerciseDetail({ ex: initial, neighbors, close, avatarSex = undefined }) {
  const list = neighbors?.length ? neighbors : [initial]
  const [idx, setIdx] = useState(() => neighborIndexOf(list, initial.id))
  const ex = list[idx] || initial
  const st = useStore(s => s.S)
  const last = lastEntryFor(st, ex.id)
  const best = bestWeightFor(st, ex.id)
  const canSwipe = list.length > 1
  const stageRef = useRef(null)
  const swipe = useRef({ x: 0, y: 0, dx: 0, active: false, axis: null, moved: false })
  const ignoreClickUntil = useRef(0)
  const [offset, setOffset] = useState(0)

  const go = dir => {
    if (!canSwipe) return
    setIdx(i => cycleNeighborIndex(list.length, i, dir))
  }

  useEffect(() => {
    document.querySelector('#modal-root .sheet:last-of-type')?.scrollTo({ top: 0 })
  }, [ex.id])

  useEffect(() => {
    const el = stageRef.current
    if (!el || !canSwipe) return
    const onMove = e => {
      const t = e.touches?.[0]
      const s = swipe.current
      if (!t || !s.active) return
      const dx = t.clientX - s.x
      const dy = t.clientY - s.y
      if (!s.axis) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return
        s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      }
      if (s.axis !== 'x') return
      e.preventDefault()
      s.dx = dx
      s.moved = true
      setOffset(Math.max(-160, Math.min(160, dx)))
    }
    el.addEventListener('touchmove', onMove, { passive: false })
    return () => el.removeEventListener('touchmove', onMove)
  }, [canSwipe])

  const onSwipeStart = e => {
    if (!canSwipe) return
    const block = e.target.closest?.('button, a, input, textarea, [role="slider"], .sld')
    if (block && !block.classList.contains('ex-swipe-edge')) return
    const t = e.touches?.[0]
    if (!t) return
    swipe.current = { x: t.clientX, y: t.clientY, dx: 0, active: true, axis: null, moved: false }
  }
  const onSwipeEnd = () => {
    const s = swipe.current
    if (!s.active) return
    const dx = s.dx
    const moved = s.moved
    s.active = false
    s.axis = null
    setOffset(0)
    if (!moved) return
    if (dx < -48) {
      ignoreClickUntil.current = Date.now() + 400
      go(1)
    } else if (dx > 48) {
      ignoreClickUntil.current = Date.now() + 400
      go(-1)
    }
  }
  const onEdgeClick = dir => e => {
    e.stopPropagation()
    if (Date.now() < ignoreClickUntil.current) return
    go(dir)
  }

  return (
    <div className="ex-detail">
      <div
        ref={stageRef}
        className="ex-detail-swipe"
        style={{ transform: offset ? `translateX(${offset * 0.22}px)` : undefined }}
        onTouchStart={onSwipeStart}
        onTouchEnd={onSwipeEnd}
        onTouchCancel={onSwipeEnd}
      >
        <h3 className="capitalize">{exerciseName(ex)}</h3>
        <div className="ex-detail-stage">
          <Media ex={ex} key={ex.id} avatarSex={avatarSex} />
          {canSwipe && (
            <button
              type="button"
              className="ex-swipe-edge is-prev"
              data-nodrag
              aria-label={t('Previous exercise')}
              onClick={onEdgeClick(-1)}
            >
              <Icon name="chevronLeft" />
            </button>
          )}
          {canSwipe && (
            <button
              type="button"
              className="ex-swipe-edge is-next"
              data-nodrag
              aria-label={t('Next exercise')}
              onClick={onEdgeClick(1)}
            >
              <Icon name="chevronRight" />
            </button>
          )}
        </div>
      </div>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', margin: '10px 0' }}>
        <span className="tag acc">{sentenceCase(t(ex.bp))}</span>
        {ex.tg && <span className="tag"><Icon name="target" />{sentenceCase(t(ex.tg))}</span>}
        <span className="tag"><Icon name="dumbbell" />{sentenceCase(t(ex.eq))}</span>
        {smOf(ex).slice(0, 3).map((s, i) => <span key={i} className="tag">{sentenceCase(t(s))}</span>)}
      </div>
      {ex.desc && <div className="exnote">{ex.desc}</div>}
      {best > 0 && <div className="small row" style={{ marginBottom: 6, gap: 5 }}><Icon name="trophy" style={{ fontSize: 14, color: 'var(--yellow)' }} />{t('Best:')} <b className="accent">{fmtNum(toDisplayMass(best, st.displayUnit || 'kg'))} {st.displayUnit || 'kg'}</b>{last ? ` · ${t('last')} ${fmtDate(last.d)}: ${last.sets.map(s => setLabel(ex.id, s, last.target, st.displayUnit || 'kg')).join(', ')}` : ''}</div>}
      <Button variant="primary" icon="plus" style={{ margin: '10px 0 4px' }} onClick={() => addToRoutineSheet(ex)}>{t('Add to my plan')}</Button>
      {ex.custom && <div className="row" style={{ gap: 8, marginTop: 8 }}>
        <Button icon="pencil" style={{ flex: 1 }} onClick={() => { close(); customExSheet(ex) }}>{t('Edit')}</Button>
        <Button variant="danger" icon="trash" style={{ flex: 1 }} onClick={() => deleteCustomEx(ex, close)}>{t('Delete')}</Button>
      </div>}
      {!isCardio(ex) && <OneRM ex={ex} key={ex.id} />}
      {instrFor(ex).length > 0 &&<><h4 className="sec">{t('How to')}{!INSTR_LANGS.includes(getLang()) && <span className="dim" style={{ textTransform: 'none', letterSpacing: 0 }}> · {t('instructions in English')}</span>}</h4><ol className="steps-list">{instrFor(ex).map((s, i) => <li key={i}>{s}</li>)}</ol></>}
    </div>
  )
}
export const exerciseDetailSheet = (ex, neighbors, opts = {}) => ui().openSheet(close => <ExerciseDetail ex={ex} neighbors={neighbors} close={close} avatarSex={opts.avatarSex} />)

/* ============================ add to routine ============================ */
function AddToRoutine({ ex, close }) {
  const owner=useRef(useStore.getState().getScopeToken())
  const st = useStore(s => s.S)
  const pick = rid => {
    close()
    const isNew = rid === '_new'
    exConfigSheet(ex, null, cfg => {
      if(!useStore.getState().isScopeCurrent(owner.current))throw new Error('account-scope-changed')
      const destination=S().routines.find(item=>item.id===rid)
      if(!isNew&&(!destination||destination.assigned))throw new Error(t('This routine is read-only'))
      let saved
      update(s => {
        let r = isNew ? { id: routineId(), name: t('New routine'), emoji: DEFAULT_GLYPH, ex: [] } : s.routines.find(x => x.id === rid)
        if (isNew) s.routines.push(r)
        if(!r||r.assigned)throw new Error(t('This routine is read-only'))
        r.ex.push({id:ex.id,...cfg});saved=r
      })
      return saved
    }, null, isNew ? null : st.routines.find(x => x.id === rid),undefined,undefined,r=>{
      toast(t('“{0}” added to {1}', exerciseName(ex), r ? routineName(r) : t('routine')))
      if (isNew && r) { beginPersonalRoutineJourney(r.id,{hasName:Boolean(r.name),hasExercises:r.ex.length>0}); nav('/plan/r/' + r.id) }
    })
  }
  return <>
    <h3 className="capitalize">{t('Add “{0}”', exerciseName(ex))}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Pick a routine — sets, reps & weight come next.')}</div>
    <div className="list">
      {st.routines.filter(r=>!r.assigned).map(r => <button type="button" key={r.id} className="item" onClick={() => pick(r.id)}>
        <span className="lrow-i"><RoutineMuscleThumb routine={r} body={st.body} /></span>
        <div className="grow"><div className="tt">{routineName(r)}</div><div className="ss">{exCount(r.ex.length)}</div></div>
        {r.ex.some(e => e.id === ex.id) && <span className="tag">{t('already in')}</span>}<Icon name="plus" className="chev" />
      </button>)}
      <button type="button" className="item" onClick={() => pick('_new')}><span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="plus" /></span>
        <div className="grow"><div className="tt">{t('New routine')}</div><div className="ss">{t('Create one and start with this exercise')}</div></div><Icon name="plus" className="chev" /></button>
    </div>
  </>
}
export const addToRoutineSheet = ex => ui().openSheet(close => <AddToRoutine ex={ex} close={close} />)

/* ============================ custom exercises (issue #11) ============================ */
// Name + body part is all it takes — the exercise then behaves like any built-in one
// (planning, logging, PRs, stats), just without an animation.
function CustomExForm({ existing, prefill, onDone = undefined, close, sheetId }) {
  const action = useLocalSheetSave(sheetId)
  const [n, setN] = useState(existing ? existing.n : (prefill || ''))
  const [bp, setBp] = useState(existing ? existing.bp : '')
  const [desc, setDesc] = useState(existing ? (existing.desc || '') : '')
  const save = () => action.run(() => {
    const name = n.trim()
    if (!name) { toast(t('Give it a name')); return false }
    if (!bp) { toast(t('Pick a body part')); return false }
    const dup = allExercises(S()).find(e => e.n.toLowerCase() === name.toLowerCase() && e.id !== (existing || {}).id)
    if (dup) { toast(t('“{0}” already exists', dup.n)); return false }
    const d = desc.trim().slice(0, 1000)
    let id = existing && existing.id
    if (existing) update(s => { const c = (s.customEx || []).find(x => x.id === id); if (c) { c.n = name; c.bp = bp; c.desc = d } })
    else {
      id = 'c' + uid()
      update(s => { (s.customEx = s.customEx || []).push({ id, n: name, bp, desc: d, tg: '', eq: 'custom', custom: true }) })
    }
    return { id, name }
  }, result => {
    close()
    if (!existing) toast(t('“{0}” created', result.name))
    onDone && onDone(EXIDX[result.id])
  })
  return <>
    <fieldset disabled={action.needsPersistence} style={{ display: 'contents' }}>
    <h3>{existing ? t('Edit custom exercise') : t('Create your own exercise')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Name it and pick a body part — it behaves like any other exercise, just without an animation.')}</div>
    <input className="input" aria-label={t('Exercise name')} placeholder={t('Exercise name')} value={n} onChange={e => setN(e.target.value)} />
    <div className="chips" style={{ margin: '12px 0' }}>
      {BODYPARTS.map(b => <button key={b} className={'chip' + (bp === b ? ' on' : '')} onClick={() => setBp(b)}>{sentenceCase(t(b))}</button>)}
    </div>
    {bp === 'cardio' && <div className="small dim row" style={{ marginBottom: 10, gap: 5 }}><Icon name="figureRun" style={{ fontSize: 13 }} />{t('Cardio exercises log time + speed instead of weight × reps.')}</div>}
    <textarea className="input" rows={4} maxLength={1000} aria-label={t('Description (optional) — setup, cues, anything you want to remember')} placeholder={t('Description (optional) — setup, cues, anything you want to remember')}
      value={desc} onChange={e => setDesc(e.target.value)} />
    </fieldset>
    <div style={{ height: 14 }} />
    {action.error && <FppActionFeedback state="error">{action.error}</FppActionFeedback>}
    <Button feedback="persistence" variant="primary" onAction={action.needsPersistence ? action.retry : save} onSuccess={action.complete} onError={action.onError} loadingLabel={t('Salvando…')} successLabel={t('Saved')}>{action.needsPersistence ? t('Tentar novamente') : existing ? t('Save') : t('Create exercise')}</Button>
    {existing && <><div style={{ height: 8 }} /><Button variant="danger" icon="trash" disabled={action.needsPersistence} onClick={() => { close(); deleteCustomEx(existing) }}>{t('Delete exercise')}</Button></>}
  </>
}
export const customExSheet = (existing, onDone, prefill) => { let sheetId; const h = ui().openSheet((close, context) => <CustomExForm existing={existing} prefill={prefill} onDone={onDone} sheetId={context?.id || sheetId} close={close} />); sheetId = h.id; return h }

export function deleteCustomEx(ex, afterDelete) {
  if(!(S().customEx||[]).some(item=>item.id===ex.id))return
  if(S().routines.some(r=>r.assigned&&r.ex.some(entry=>entry.id===ex.id))){toast(t('This routine is read-only'));return}
  if (S().active?.entries.some(e => e.id === ex.id)) { toast(t('Finish your current workout first')); return }
  confirmSheet({
    title: t('Delete “{0}”?', exerciseName(ex)),
    message: t('It will be removed from your routines. Already-logged workouts keep their sets.'),
    confirmText: t('Delete'), danger: true,
    onConfirm: async () => {
      if(S().routines.some(r=>r.assigned&&r.ex.some(entry=>entry.id===ex.id)))throw new Error(t('This routine is read-only'))
      if(!(S().customEx||[]).some(item=>item.id===ex.id)||S().active?.entries.some(item=>item.id===ex.id))throw new Error(t('Finish your current workout first'))
      update(s => {
        // Keep display and muscle metadata in history before the custom catalogue row disappears.
        const snapshot = exerciseMuscleSnapshot(ex)
        s.workouts.forEach(w => w.entries.forEach(e => {
          if (e.id !== ex.id) return
          e.n = ex.n
          if (!e.muscleSnapshot || !Object.keys(e.muscleSnapshot).length) e.muscleSnapshot = snapshot
        }))
        s.customEx = (s.customEx || []).filter(x => x.id !== ex.id)
        s.routines.filter(r=>!r.assigned).forEach(r => { r.ex = r.ex.filter(e => e.id !== ex.id); cleanupSg(r.ex) })
        delete s.exWeights[ex.id]
      })
      await flushLocalSave()
      toast(t('Exercise deleted'))
      afterDelete && afterDelete()
    }
  })
}

/* ============================ exercise picker ============================ */
// Exercises already used in your routines or past workouts (for the "Chosen" filter + a marker).
function usageMap(st) {
  const u = {}
  st.routines.forEach(r => r.ex.forEach(e => { u[e.id] = (u[e.id] || 0) + 1 }))
  st.workouts.forEach(w => w.entries.forEach(e => { u[e.id] = (u[e.id] || 0) + 1 }))
  return u
}

function ExercisePickerPreview({ exercise, selected = undefined, quickAdd = undefined, onChoose, onConfigure, avatarSex = undefined }) {
  const root = useRef(null)
  useEffect(() => {
    const reveal = () => {
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      root.current?.scrollIntoView?.({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
    }
    const frame = window.requestAnimationFrame?.(reveal) ?? window.setTimeout(reveal, 0)
    return () => {
      if (window.cancelAnimationFrame) window.cancelAnimationFrame(frame)
      else window.clearTimeout(frame)
    }
  }, [exercise.id])

  return <div className="exercise-picker-preview" ref={root}>
    <Media ex={exercise} compact avatarSex={avatarSex} />
    <div className="exercise-picker-preview-actions">
      {selected ? <span className="tag acc"><Icon name="check" />{t('already in')}</span> : <>
        {quickAdd && <button type="button" className="iconbtn picker-cfg" aria-label={t('Configure before adding')} title={t('Configure before adding')} onClick={onConfigure}><Icon name="gear" /></button>}
        <Button size="sm" variant="primary" icon={quickAdd ? 'plus' : 'check'} onClick={onChoose}>{quickAdd ? t('Add exercise') : t('Choose')}</Button>
      </>}
    </div>
  </div>
}

function ExercisePicker({ onPick, close, routineId = undefined, quickAdd = undefined, closeOnPick = false, title = undefined, excludeIds = [], catalogOnly = false, avatarSex = undefined }) {
  const st = useStore(s => s.S)
  const usage = usageMap(st)
  const selectedIds = new Set((st.routines.find(r => r.id === routineId)?.ex || []).map(e => e.id))
  const [q, setQ] = useState('')
  const [bp, setBp] = useState('')          // '' = all, '★' = chosen, else a body part
  const [eq, setEq] = useState('')          // '' = any equipment
  const [shown, setShown] = useState(50)
  const [previewId, setPreviewId] = useState(null)
  const ql = q.toLowerCase().trim()
  const all = catalogOnly ? EXDB : allExercises(st)
  let base = all.filter(e =>
    (bp === '★' ? usage[e.id] : (!bp || e.bp === bp)) &&
    (!ql || exerciseSearchText(e).includes(ql)))
  if (bp === '★') base = [...base].sort((a, b) => (usage[b.id] - usage[a.id]) || (a.n < b.n ? -1 : 1))
  const eqOpts = equipmentOf(base)
  // Drop the equipment filter if the search narrowed it away, so you never hit a dead end.
  const eqOn = eqOpts.includes(eq) ? eq : ''
  const f = eqOn ? base.filter(e => e.eq === eqOn) : base
  const chosenCount = Object.keys(usage).length
  const choose = (exercise, meta) => {
    setPreviewId(null)
    if (closeOnPick) close()
    onPick(exercise, meta)
  }
  return <>
    <div className="row between sheet-title-row">
      <h3>{title || t('Add exercise')}</h3>
      <Button size="sm" variant="tinted" activation="immediate" icon="check" onClick={close}>{t('Done')}</Button>
    </div>
    <div className="muted small exercise-picker-help">{t('Tap an exercise to preview it before choosing.')}</div>
    <div className="search exercise-picker-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
      <input type="search" inputMode="search" enterKeyHint="search" autoComplete="off" className="input" aria-label={t('Search {0} exercises…', all.length)} placeholder={t('Search {0} exercises…', all.length)} value={q} onChange={e => { setQ(e.target.value); setShown(50); setPreviewId(null) }} />
      {q && <button type="button" className="exercise-picker-clear" aria-label={t('Clear')} onClick={() => { setQ(''); setShown(50); setPreviewId(null) }}><Icon name="xmark" /></button>}
    </div>
    <div className="chips" style={{ margin: eqOpts.length > 1 ? '10px 0 6px' : '10px 0' }}>
      {chosenCount > 0 && <button className={'chip' + (bp === '★' ? ' on' : '')} onClick={() => { setBp('★'); setEq(''); setShown(50); setPreviewId(null) }}><Icon name="starFill" style={{ fontSize: 12, display: 'inline-block', marginRight: 4, verticalAlign: '-1px' }} />{t('Chosen')} ({chosenCount})</button>}
      <button className={'chip nocap' + (!bp ? ' on' : '')} onClick={() => { setBp(''); setEq(''); setShown(50); setPreviewId(null) }}>{t('All')}</button>
      {BODYPARTS.map(b => <button key={b} className={'chip' + (bp === b ? ' on' : '')} onClick={() => { setBp(b); setEq(''); setShown(50); setPreviewId(null) }}>{sentenceCase(t(b))}</button>)}
    </div>
    {eqOpts.length > 1 && <div className="chips" style={{ marginBottom: 10 }}>
      <button className={'chip nocap' + (!eqOn ? ' on' : '')} onClick={() => { setEq(''); setShown(50); setPreviewId(null) }}>{t('Any equipment')}</button>
      {eqOpts.map(x => <button key={x} className={'chip' + (eqOn === x ? ' on' : '')} onClick={() => { setEq(x); setShown(50); setPreviewId(null) }}>{sentenceCase(t(x))}</button>)}
    </div>}
    <div className="list exercise-picker-list">
      {!catalogOnly && bp !== '★' && <button type="button" className="item" onClick={() => {
        if (closeOnPick) close()
        customExSheet(null, ex => onPick(ex), q.trim())
      }}>
        <div className="thumb thumb-x"><Icon name="plus" /></div>
        <div className="grow"><div className="tt">{t('Create your own exercise')}</div><div className="ss">{t('name + body part, no animation')}</div></div><Icon name="plus" className="chev" />
      </button>}
      {f.slice(0, shown).map(e => {
        const selected = selectedIds.has(e.id) || excludeIds.includes(e.id)
        const previewing = previewId === e.id
        const previewDomId = `exercise-picker-preview-${e.id}`
        return <div key={e.id} className={'item picker-item' + (selected ? ' item-selected' : '') + (previewing ? ' is-previewing' : '')}>
          <button type="button" className="picker-item-main" aria-expanded={previewing} aria-controls={previewing ? previewDomId : undefined}
            onClick={() => setPreviewId(current => current === e.id ? null : e.id)}>
            <ExerciseSpriteThumb ex={e} /><span className="grow"><span className="tt">{exerciseName(e)}</span><span className="ss">{sentenceCase(t(e.tg || e.bp))} · {sentenceCase(t(e.eq))}</span></span>
            {selected && <span className="tag acc"><Icon name="check" />{t('already in')}</span>}
            {!selected && usage[e.id] && <span className="tag acc"><Icon name="starFill" /></span>}
            <Icon name={previewing ? 'minus' : 'plus'} className="chev" />
          </button>
          {previewing && <div id={previewDomId}>
            <ExercisePickerPreview
              exercise={e}
              selected={selected}
              quickAdd={quickAdd}
              onChoose={() => choose(e, quickAdd ? {} : undefined)}
              onConfigure={() => { setPreviewId(null); onPick(e, { configure: true }) }}
              avatarSex={avatarSex}
            />
          </div>}
        </div>
      })}
      {f.length === 0 && <div className="empty">{t(bp === '★' ? 'Nothing chosen yet — add exercises and they’ll show up here.' : 'No match')}<Button variant="ghost" onClick={() => {setQ('');setBp('');setEq('');setShown(50)}}>{t('Clear filters')}</Button></div>}
    </div>
    {f.length > shown && <><div style={{ height: 8 }} /><Button onClick={() => setShown(s => s + 50)}>{t('Show more')}</Button></>}
  </>
}
export const exercisePicker = (onPick, opts = {}) => ui().openSheet(close => <ExercisePicker onPick={onPick} close={close} {...opts} />)

/* ============================ exercise config ============================ */
// Progression settings for one exercise (issue #17). Shown inside the config sheet because
// "how does this lift go up" belongs next to sets and reps, not in a separate screen. Left
// on "follow the routine" it inherits, so most people never touch it.
function ProgressionFields({ ex, mode, c, setC, routine, unit = undefined }) {
  const options = POLICIES_FOR[mode] || ['off']
  if (options.length < 2) return null
  const inherited = policyFor({ id: ex.id }, routine, mode)
  const active = policyFor({ ...c, id: ex.id }, routine, mode)
  const inc = c.inc > 0 ? c.inc : (mode === 'time' ? 5 : defaultIncrement(ex.id, 'kg'))
  return <>
    <h4 className="sec">{t('Progression')}</h4>
    <div className="sect-b" style={{ marginBottom: 8 }}>
      <SelectRow title={t('Rule')} sheetTitle={t('Progression')} value={c.prog || ''} onChange={v => setC(x => ({ ...x, prog: v || undefined }))}
        options={[{ value: '', label: t('Follow the routine ({0})', t(POLICY_NAME[inherited])) },
          ...options.map(p => ({ value: p, label: t(POLICY_NAME[p]) }))]} />
    </div>
    <div className="small dim" style={{ marginBottom: active === 'off' ? 18 : 10 }}>{t(POLICY_DESC[active])}</div>
    {active !== 'off' && <div className="row cfgrow" style={{ marginBottom: 18 }}>
      {mode === 'time' ? <Stepper label={t('Step (seconds)')} value={inc} step={5} decimal={false} onChange={v => setC(x => ({ ...x, inc: v }))} />
        : <MassStepper label={t('Step ({0})', unit)} value={inc} unit={unit} step={unit === 'lb' ? 2.5 : 1.25} onChange={v => setC(x => ({ ...x, inc: v }))} />}
      {active === 'double' && <Stepper label={t('Reps from')} value={c.repsMin || Math.max(1, (c.reps || 10) - 2)}
        step={1} decimal={false} onChange={v => setC(x => ({ ...x, repsMin: v }))} />}
    </div>}
  </>
}

function ExConfig({ ex, existing, onSave = undefined, onDelete, close, routine, initial, saveLabel, sheetId, onSaved = undefined, context = undefined }) {
  const personal = useStore(s => s.S)
  const st = context || personal
  const displayUnit = st.displayUnit || 'kg'
  const action = useLocalSheetSave(sheetId)
  const cardio = exerciseDefaultMode(ex.id) === 'cardio'
  const [c, setC] = useState(() => {
    let cfg = existing || initial
    if (!cfg) {
      cfg = defaultConfig(ex.id)
      cfg.weight = context ? 0 : (st.exWeights[ex.id] || {}).w || suggestedWeightFor(st, ex.id)
    }
    return cfg
  })
  const localSavePending = action.needsPersistence
  const reduced = useReducedMotion()
  // Cardio keeps its own duration+speed form; the reps/time choice (issue #16) is offered for
  // everything else, which is where the gap was — planks, hangs, wall sits, loaded carries.
  const mode = cardio ? 'cardio' : modeOf({ ...c, id: ex.id })
  // Both default from the dataset and are then whatever the config says — see isBw.
  const bw = !cardio && isBw({ ...c, id: ex.id })
  const perSide = isPerSide(c)
  // Keep whatever the other mode already had (sets, weight) and fill only what is missing.
  const setMode = m => setC(x => ({ ...defaultConfig(ex.id, m), ...x, mode: m }))
  const save = () => action.run(() => {
    const sets = Math.max(1, Math.round(c.sets) || (cardio ? 1 : 3))
    // Only carry progression settings that differ from the inherited default, so a plan file
    // stays readable and "follow the routine" keeps meaning exactly that.
    const prog = {}
    if (c.prog) prog.prog = c.prog
    if (c.inc > 0) prog.inc = c.inc
    // Written only when it differs from what the dataset already says, so a barbell config
    // stays exactly the shape it was before these flags existed.
    // `bodyweight` is true of a hold as much as of a set of reps; `side` is not — it counts
    // reps, and a timed hold has none. Switching an exercise to Time therefore drops it
    // rather than carrying a flag nothing downstream can read.
    const flags = {}
    if (bw !== isBodyweightEq(ex.id)) flags.bodyweight = bw
    let savedResult
    if (cardio) savedResult=onSave({ sets, min: Math.max(1, Math.round(c.min) || 20), speed: Math.max(0, c.speed || 8) })
    else if (mode === 'time') savedResult=onSave({ sets, mode: 'time', sec: Math.max(1, Math.round(c.sec) || 45), weight: Math.max(0, c.weight || 0), ...flags, ...prog })
    else {
      // A unilateral target is stored even: the split has to divide, and a typed 15 would
      // otherwise plan seven reps on one side and eight on the other, every session.
      const typed = Math.max(1, Math.round(c.reps) || 10)
      const reps = perSide ? Math.ceil(typed / 2) * 2 : typed
      const out = { sets, mode: 'reps', reps, weight: Math.max(0, c.weight || 0), ...flags, ...(perSide ? { side: true } : {}), ...prog }
      if (policyFor({ ...c, id: ex.id }, routine, 'reps') === 'double') Object.assign(out, {repsMin: Math.min(reps, Math.max(1, Math.round(c.repsMin) || Math.max(1, reps - 2)))})
      // A ceiling below the working reps would tell you to add a set on day one.
      if (bw && !(out.weight > 0) && c.repsMax > 0) Object.assign(out, {repsMax: Math.max(reps, Math.round(c.repsMax))})
      savedResult=onSave(out)
    }
    return savedResult
  }, result=>{close();onSaved?.(result)})
  return <>
    <fieldset disabled={localSavePending} style={{ display: 'contents' }}>
    <h3 className="capitalize">{exerciseName(ex)}</h3>
    <Media ex={ex} compact avatarSex={context?.profile?.sex} />
    <div className="row" style={{ gap: 6, flexWrap: 'wrap', margin: '10px 0 14px' }}>
      {cardio && <span className="tag acc"><Icon name="figureRun" />{t('Cardio')}</span>}
      <span className="tag">{sentenceCase(t(ex.tg || ex.bp))}</span><span className="tag">{sentenceCase(t(ex.eq))}</span>
    </div>
    {ex.desc && <div className="exnote">{ex.desc}</div>}
    {!cardio && <div style={{ marginBottom: 14 }}>
      <Segmented className="seg-range" value={mode} onChange={setMode}
        options={[{ value: 'reps', label: t('Reps') }, { value: 'time', label: t('Time') }]} />
    </div>}
    <AnimatePresence initial={false} mode="wait">
    <motion.div key={mode} className="row cfgrow" style={{ marginBottom: mode === 'time' ? 8 : 18 }}
      initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduced ? undefined : { opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.12 }}>
      {cardio ? <>
        <Stepper label={t('Intervals')} value={c.sets} step={1} decimal={false} onChange={v => setC(x => ({ ...x, sets: v }))} />
        <Stepper label={t('Minutes')} value={c.min} step={1} decimal={false} onChange={v => setC(x => ({ ...x, min: v }))} />
        <Stepper label={t('Speed (km/h)')} value={c.speed} step={0.5} onChange={v => setC(x => ({ ...x, speed: v }))} />
      </> : mode === 'time' ? <>
        <Stepper label={t('Sets')} value={c.sets} step={1} decimal={false} onChange={v => setC(x => ({ ...x, sets: v }))} />
        <Stepper label={t('Seconds')} value={c.sec} step={5} decimal={false} onChange={v => setC(x => ({ ...x, sec: v }))} />
        <MassStepper label={t('Weight ({0})', displayUnit)} value={c.weight} unit={displayUnit} onChange={v => setC(x => ({ ...x, weight: v }))} />
      </> : <>
        <Stepper label={t('Sets')} value={c.sets} step={1} decimal={false} onChange={v => setC(x => ({ ...x, sets: v }))} />
        <Stepper label={t('Reps')} value={c.reps} step={perSide ? 2 : 1} decimal={false} onChange={v => setC(x => ({ ...x, reps: v }))} />
        {/* On bodyweight work the weight stepper is the click #32 is about, so it is not here
            until there is a belt to describe — see the added-weight row below. */}
        {!bw && <MassStepper label={t('Weight ({0})', displayUnit)} value={c.weight} unit={displayUnit} onChange={v => setC(x => ({ ...x, weight: v }))} />}
      </>}
    </motion.div>
    </AnimatePresence>
    {mode === 'time' && !bw && <div className="small dim" style={{ marginBottom: 18 }}>
      {t('A timer runs while you hold the set. Leave the weight at 0 for bodyweight holds.')}
    </div>}
    <details className="routine-advanced ex-config-more" style={st.simpleMode !== false ? { display: 'none' } : undefined}>
      <summary><span><Icon name="gear" />{t('More')}</span></summary>
      <div className="routine-advanced-body">
    {/* ---------- bodyweight + per side (issues #31/#32/#33) ---------- */}
    {!cardio && <div className="sect-b" style={{ marginBottom: 8 }}>
      <Row icon="figureStrength" iconTint="var(--acc)" title={t('Bodyweight')}
        subtitle={bw ? t('No weight to enter — just log the reps.') : t('Ask for a weight on every set.')}>
        <Switch checked={bw} onChange={v => setC(x => ({ ...x, bodyweight: v, weight: v ? 0 : x.weight }))} />
      </Row>
      {mode === 'reps' && <Row icon="shuffle" iconTint="var(--blue)" title={t('Reps per side')}
        subtitle={perSide ? t('You still log the total: {0} is {1} per side.', c.reps || 0, fmtNum(sideReps(c.reps))) : t('For lunges, single-arm rows and the like.')}>
        {/* Turning it on rounds the target up to an even number, since half of an odd
            total is a rep one side does not get. */}
        <Switch checked={perSide} onChange={v => setC(x => ({ ...x, side: v || undefined, reps: v ? Math.ceil((x.reps || 0) / 2) * 2 : x.reps }))} />
      </Row>}
    </div>}
    {/* A stepper is too wide to sit in a list row next to a label — it squeezes the text to
        one word per line — so added weight gets the same full-width treatment as sets and
        reps, with its explanation underneath. */}
    {bw && <>
      <div className="row cfgrow" style={{ marginBottom: 8 }}>
        <MassStepper label={t('Added ({0})', displayUnit)} value={c.weight || 0} unit={displayUnit}
          onChange={v => setC(x => ({ ...x, weight: v }))} />
      </div>
      <div className="small dim" style={{ marginBottom: 18 }}>
        {t('For dips or pull-ups with a belt. Progression then follows the weight.')}
      </div>
    </>}
    {/* The rep ceiling only means something when there is no load to add instead. */}
    {mode === 'reps' && bw && !(c.weight > 0) && <div className="row cfgrow" style={{ marginBottom: 18 }}>
      <Stepper label={t('Top of the range')} value={c.repsMax || 0} step={1} decimal={false}
        onChange={v => setC(x => ({ ...x, repsMax: v }))} />
    </div>}
    {mode === 'reps' && bw && !(c.weight > 0) && <div className="small dim" style={{ marginTop: -10, marginBottom: 18 }}>
      {c.repsMax > 0
        ? t('Reps climb to {0}, then a set is added and the reps start over. At {1} sets it asks you to add weight instead.', c.repsMax, MAX_BW_SETS)
        : t('Reps climb by one whenever every set was clean. Set a ceiling to add sets instead of reps forever.')}
    </div>}
    <ProgressionFields ex={ex} mode={mode} c={c} setC={setC} routine={routine} unit={displayUnit} />
      </div>
    </details>
    </fieldset>
    {action.error && <FppActionFeedback state="error">{action.error}</FppActionFeedback>}
    <Button feedback="persistence" variant="primary" onAction={action.needsPersistence ? action.retry : save} onSuccess={action.complete} loadingLabel={t('Salvando…')} successLabel={t('Salvo')}
      onError={action.onError}>{saveLabel || (existing ? t('Save') : t('Add to routine'))}</Button>
    {ex.custom && <><div style={{ height: 8 }} /><Button icon="pencil" disabled={localSavePending} onClick={() => { close(); customExSheet(ex) }}>{t('Edit or delete this exercise')}</Button></>}
    {onDelete && <><div style={{ height: 8 }} /><Button variant="danger" disabled={localSavePending} onClick={() => { close(); onDelete() }}>{t('Remove from routine')}</Button></>}
  </>
}
export const exConfigSheet = (ex, existing, onSave, onDelete, routine, initial, saveLabel, onSaved = undefined, context = undefined) => {
  let sheetId
  const handle = ui().openSheet((close, sheetContext) => <ExConfig context={context} onSaved={onSaved} ex={ex} existing={existing} initial={initial} onSave={onSave} onDelete={onDelete} routine={routine} saveLabel={saveLabel} close={close} sheetId={sheetContext?.id || sheetId} />)
  sheetId = handle.id
  return handle
}

/* ============================ glyph picker ============================ */
// Grouped by what the glyph means for a training day, so picking one is a scan
// of four short rows rather than a hunt through twenty loose icons.
export const glyphPicker = (current, onPick) => {
  const cur = glyphOf(current)
  return ui().openSheet(close => <>
    <h3>{t('Pick an icon')}</h3>
    {GLYPH_GROUPS.map(g => (
      <div key={g.key} style={{ marginBottom: 14 }}>
        <div className="sect-t" style={{ padding: '0 2px 7px' }}>{t(g.key)}</div>
        <div className="glyph-grid">
          {g.items.map(n => (
            <button key={n} className={'glyph-cell' + (n === cur ? ' on' : '')}
              onClick={() => { close(); onPick(n) }} aria-label={n}>
              <Icon name={n} />
            </button>
          ))}
        </div>
      </div>
    ))}
    <div style={{ height: 4 }} />
  </>)
}

/* ============================ share / print / import a plan ============================ */
export const planToolsSheet = () => ui().openSheet(close => <PlanTools close={close} />)

function PlanTools({ close }) {
  const st = useStore(s => s.S)
  const fileRef = useRef(null)
  const readingFile = useRef(false)
  const activeReader = useRef(null)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => {
    const reader = activeReader.current
    if (!reader) return
    reader.onload = null; reader.onerror = null; reader.onabort = null
    reader.abort?.()
  }, [])
  const hasRoutines = (st.routines || []).some(r => r.ex && r.ex.length)

  const exportFile = async () => {
    setError('')
    const bundle = buildPlanBundle(st, '')
    const json = JSON.stringify(bundle, null, 2)
    const name = 'fitproplayer-plan-' + todayISO() + '.json'
    if (MOBILE) {
      try { await shareExport(json, name) }
      catch (e) { if (e?.name === 'AbortError' || /cancel|dismiss/i.test(e?.message || '')) return false; throw e }
      return true
    }
    const blob = new Blob([json], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name
    try { a.click() } finally { URL.revokeObjectURL(a.href) }
  }
  const completeExport = () => {
    close()
    if (!MOBILE) toast(t('Plan file saved — send it to a friend'))
  }
  const pickFile = ev => {
    const f = ev.target.files[0]; ev.target.value = ''; if (!f) return
    if (readingFile.current) return
    readingFile.current = true
    setReading(true); setError('')
    const rd = new FileReader()
    activeReader.current = rd
    const finishRead = () => { activeReader.current = null; readingFile.current = false; setReading(false) }
    rd.onload = () => {
      try { const bundle = parsePlan(rd.result); close(); planImportSheet(bundle) }
      catch (e) { setError(t('Import failed: {0}', appErrorMessage(e))) }
      finally { finishRead() }
    }
    rd.onerror = () => { setError(t('Could not read that file')); finishRead() }
    rd.onabort = finishRead
    try { rd.readAsText(f) } catch { rd.onerror?.(undefined) }
  }

  return <>
    <h3>{t('Share your plan')}</h3>
    <div className="muted small" style={{ marginBottom: 16 }}>{t('Send your routines to a friend, or put your week on paper.')}</div>
    <Button variant="primary" icon="upload" activation="immediate" onAction={exportFile} onSuccess={completeExport} onError={() => setError(t('Não foi possível concluir a ação. Tente novamente.'))} disabled={!hasRoutines || reading} loadingLabel={t('Loading…')} successLabel={t('Saved')}>{t('Export plan file')}</Button>
    {error && <FppActionFeedback state="error">{error}</FppActionFeedback>}
    <div className="dim small" style={{ margin: '7px 2px 0', lineHeight: 1.4 }}>{t('A small file a friend imports into their own Fit Pro Player — routines only, none of your workouts or weigh-ins.')}</div>
    {!MOBILE && <>
      <div style={{ height: 12 }} />
      <Button variant="tinted" icon="download" activation="immediate" onClick={() => { close(); printPlan(st, '') }} disabled={!hasRoutines}>{t('Print / Save as PDF')}</Button>
      <div className="dim small" style={{ margin: '7px 2px 0', lineHeight: 1.4 }}>{t('A clean one-page-per-plan printout — no exercise ever splits across a page.')}</div>
    </>}
    {!hasRoutines && <div className="dim small" style={{ margin: '12px 2px 0' }}>{t('Add an exercise to a routine first — an empty plan has nothing to share.')}</div>}
    <h4 className="sec">{t('Got a plan from a friend?')}</h4>
    <Button variant="ghost" icon="folder" activation="immediate" state={reading ? 'loading' : undefined} loadingLabel={t('Loading…')} onClick={() => fileRef.current?.click()}>{t('Import a plan file')}</Button>
    <input ref={fileRef} type="file" accept="application/json,.json" disabled={reading} onChange={pickFile} hidden />
  </>
}

export const planImportSheet = bundle => { let sheetId; const h = ui().openSheet((close, context) => <PlanImport bundle={bundle} sheetId={context?.id || sheetId} close={close} />); sheetId = h.id; return h }

function PlanImport({ bundle, close, sheetId }) {
  const action = useLocalSheetSave(sheetId)
  const [schedule, setSchedule] = useState(false)
  const apply = () => action.run(() => {
    update(s => mergePlan(s, bundle, { schedule }))
  }, () => {
    close()
    toast(t('Added {0} routines to your plan', bundle.routineCount))
    nav('/plan')
  })
  return <>
    <h3>{bundle.name ? t('Import “{0}”', bundle.name) : t('Import this plan')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>
      {t(bundle.routineCount === 1 ? '{0} routine' : '{0} routines', bundle.routineCount)}
      {' · ' + exCount(bundle.exerciseCount)}
      {bundle.scheduledDays > 0
        ? ' · ' + t(bundle.scheduledDays === 1 ? 'scheduled on {0} day' : 'scheduled on {0} days', bundle.scheduledDays)
        : ''}
    </div>
    <div className="dim small" style={{ marginBottom: 14, lineHeight: 1.4 }}>{t('These are added as new routines — nothing you already have is changed.')}</div>
    {bundle.dropped > 0 && <div className="small" style={{ color: 'var(--yellow)', marginBottom: 14, lineHeight: 1.4 }}>
      {t(bundle.dropped === 1
        ? '{0} exercise in the file isn’t in your library and was left out.'
        : '{0} exercises in the file aren’t in your library and were left out.', bundle.dropped)}
    </div>}
    {bundle.scheduledDays > 0 && <div className="row between" style={{ padding: '10px 2px', borderTop: '1px solid var(--sep)', borderBottom: '1px solid var(--sep)', marginBottom: 16, gap: 12 }}>
      <div><div className="tt" style={{ fontSize: 15 }}>{t('Use this weekly schedule')}</div><div className="small dim">{t('Replaces your current Mon–Sun assignments.')}</div></div>
      <Switch checked={schedule} disabled={action.needsPersistence} onChange={setSchedule} />
    </div>}
    {action.error && <FppActionFeedback state="error">{action.error}</FppActionFeedback>}
    <Button feedback="persistence" variant="primary" onAction={action.needsPersistence ? action.retry : apply} onSuccess={action.complete} onError={action.onError} loadingLabel={t('Salvando…')} successLabel={t('Saved')}>{action.needsPersistence ? t('Tentar novamente') : t('Add to my plan')}</Button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" activation="immediate" onClick={close}>{t('Cancel')}</Button>
  </>
}

/* ============================ day override / assign ============================ */
function DayOverride({ iso, close }) {
  const st = useStore(s => s.S)
  const daily = st.planMode === 'daily'
  const wd = new Date(iso + 'T12:00:00').getDay()
  const weeklyR = !daily && st.routines.find(r => r.id === st.week[wd])
  const hasOvr = st.dayPlan[iso] !== undefined
  const effId = effectiveRoutineId(st, iso)
  const set = v => {
    update(s => { if (!v) delete s.dayPlan[iso]; else s.dayPlan[iso] = v; s.dayPlanScopes ||= {}; const period = resolvePeriodizedPlan(s, iso); if(period) s.dayPlanScopes[iso] = `${period.cycle.id}:${period.block.id}`; else delete s.dayPlanScopes[iso] })
    close()
    const picked = st.routines.find(r => r.id === v)
    toast(v === '' ? (daily ? t('Day cleared') : t('Back to weekly plan')) : v === 'rest' ? t('{0} set to rest', fmtDate(iso)) : t('{0} planned for {1}', routineName(picked), fmtDate(iso)))
  }
  return <>
    <h3>{fmtDate(iso, true)}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{daily
      ? t('Choose the workout you want for this day. Completed days remain in your history.')
      : <>{t('Weekly plan:')} {weeklyR ? routineName(weeklyR) : t('Rest')}{hasOvr && <span style={{ color: 'var(--orange)' }}> · {t('changed for this day')}</span>}<br />{t('Sick, missed a day or want a different session? Pick what to train instead.')}</>}</div>
    {!st.routines.length && <>
      <div className="empty"><div className="ico"><Icon name="clipboard" /></div>{t('No routines yet.')}<br />{t('Create one or load the starter plan.')}</div>
      <Button variant="primary" icon="plus" onClick={() => { close(); nav('/plan') }}>{t('Build my own plan')}</Button>
    </>}
    {!!st.routines.length &&
    <div className="list">
      {st.routines.map(r => <button type="button" key={r.id} className="item" onClick={() => set(r.id)}>
        <span className="lrow-i"><RoutineMuscleThumb routine={r} body={st.body} /></span>
        <div className="grow"><div className="tt">{routineName(r)}</div><div className="ss">{exCount(r.ex.length)}</div></div>
        {effId === r.id && <Icon name="check" className="accent" />}</button>)}
      <button type="button" className="item" onClick={() => set('rest')}><span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="moon" /></span><div className="grow"><div className="tt">{t('Rest / skip this day')}</div></div>{effId === null && (!daily || st.dayPlan[iso] === 'rest') && <Icon name="check" className="accent" />}</button>
      {hasOvr && <button type="button" className="item" onClick={() => set('')}><span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="reset" /></span><div className="grow"><div className="tt">{daily ? t('Clear this day') : t('Back to weekly plan')}</div></div></button>}
    </div>}
  </>
}
export const dayOverrideSheet = iso => ui().openSheet(close => <DayOverride iso={iso} close={close} />)

function DayAssign({ day, close }) {
  const st = useStore(s => s.S)
  const set = v => { update(s => { if (v) s.week[day] = v; else delete s.week[day] }); close() }
  return <>
    <h3>{t(DAYN[day])}</h3>
    {!st.routines.length ? <>
      <div className="empty"><div className="ico"><Icon name="clipboard" /></div>{t('No routines yet.')}<br />{t('Create one or load the starter plan.')}</div>
      <Button variant="primary" icon="plus" onClick={() => { close(); nav('/plan') }}>{t('Build my own plan')}</Button>
    </> : <div className="list">
      <button type="button" className="item" onClick={() => set('')}><span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="moon" /></span><div className="grow"><div className="tt">{t('Rest day')}</div></div>{!st.week[day] && <Icon name="check" className="accent" />}</button>
      {st.routines.map(r => <button type="button" key={r.id} className="item" onClick={() => set(r.id)}>
        <span className="lrow-i"><RoutineMuscleThumb routine={r} body={st.body} /></span>
        <div className="grow"><div className="tt">{routineName(r)}</div><div className="ss">{exCount(r.ex.length)}</div></div>
        {st.week[day] === r.id && <Icon name="check" className="accent" />}</button>)}
    </div>}
  </>
}
export const dayAssignSheet = day => ui().openSheet(close => <DayAssign day={day} close={close} />)

export const workoutShareSheet = w => ui().openSheet((_complete, sheet) => <WorkoutShareModal w={w} onClose={() => ui().requestCloseSheet(sheet.id, 'button')} />, { className: 'share-sheet-modal', title: t('Compartilhar treino') })

function WorkoutSetLabel({ label = undefined }) {
  const rir = label.match(/^(.*?)( \(RIR [^)]+\))$/)
  if (!rir) return label
  return <>{rir[1]}<MetricInfoButton className="workout-set-rir" label={rir[2]} description="Repetições em reserva: quantas você ainda conseguiria fazer antes da falha." /></>
}

function WorkoutDetail({ w, close }) {
  const personal = useStore(s => s.S)
  const st = personal
  const displayUnit = st.displayUnit || 'kg'
  const [openEntry, setOpenEntry] = useState(null)
  const reduced = useReducedMotion()
  return <>
    <h3>{w.name}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{[fmtHistoryDate(w.d), ...durPart(workoutDuration(w)), fmtTrainingVolume(w.vol, displayUnit), ...(w.bw ? [fmtNum(toDisplayMass(w.bw, displayUnit)) + ' ' + displayUnit] : [])].join(' · ')}</div>
    {w.note && <div className="workout-note"><strong>{t('Nota do treino')}</strong><p>{w.note}</p></div>}
    {w.entries.map((e, i) => {
      const ex = EXIDX[e.id]
      const hasAnimation = ex && (hasExercise3d(ex) || hasExerciseGuideAsset(ex))
      const expanded = openEntry === i && hasAnimation
      const title = ex ? exerciseName(ex) : (e.n || e.id)
      const doneSets = e.sets.filter(s => s.done)
      const toggleEntry = () => setOpenEntry(cur => cur === i ? null : i)
      return <div key={i} className={'workout-entry-detail' + (expanded ? ' is-open' : '')}>
        <div
          className={'workout-entry-toggle' + (w.prs && w.prs.includes(e.id) ? ' has-pr' : '') + (!hasAnimation ? ' is-static' : '')}
          role={hasAnimation ? 'button' : undefined}
          tabIndex={hasAnimation ? 0 : undefined}
          aria-expanded={expanded}
          aria-disabled={hasAnimation ? undefined : true}
          aria-label={title}
          onClick={hasAnimation ? toggleEntry : undefined}
          onKeyDown={event => {
            if (!hasAnimation || (event.key !== 'Enter' && event.key !== ' ')) return
            event.preventDefault()
            toggleEntry()
          }}
        >
          {ex && <Thumb ex={ex} />}
          <div className="grow"><div className="tt capitalize" style={{ fontWeight: 600 }}>{title}</div>
            {doneSets.length ? <div className="workout-entry-sets">{doneSets.map((s, setIndex) => <span key={setIndex}><WorkoutSetLabel label={setLabel(e.id, s, e.target, displayUnit)} /></span>)}</div>
              : <div className="ss">{t('no sets')}</div>}</div>
          {hasAnimation && <Icon name={expanded ? 'minus' : 'plus'} className="chev" />}
        </div>
        {w.prs && w.prs.includes(e.id) && <MetricInfoButton className="pr" label={<><Icon name="trophy" />{getLang() === 'pt' ? 'RP' : 'PR'}</>} description="Recorde pessoal: você superou sua melhor marca anterior neste exercício." />}
        <AnimatePresence initial={false}>
          {expanded && <motion.div className="workout-entry-motion"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.18, ease: [0.2, 0.8, 0.2, 1] }}>
            {hasExercise3d(ex) ? <ExerciseMedia3D ex={ex} mode="fixed" variant="media" fallback={<ExerciseGuideAnimation ex={ex} playing fallback={<ExerciseMuscleThumb ex={ex} full />} />} /> : <ExerciseGuideAnimation ex={ex} playing fallback={<ExerciseMuscleThumb ex={ex} full />} />}
          </motion.div>}
        </AnimatePresence>
      </div>
    })}
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
      <Suspense fallback={null}><TrainingCheckinSummary workoutId={w.id} mode="history" closeCurrent={close} onReturn={() => workoutDetailSheet(w)} /></Suspense>
      <Button variant="tinted" icon="person" onClick={() => { close(); nav(trainingComparisonHref(w.id)) }}>{t('Mapa do treino')}</Button>
      <Button variant="secondary" icon="instagram" onClick={() => workoutShareSheet(w)}>{t('Compartilhar treino')}</Button>
      <Button variant="primary" icon="reset" onClick={() => { close(); repeatWorkout(w) }}>{t('Repeat {0}', w.name)}</Button>
      <Button variant="danger" onClick={() => confirmSheet({ title: t('Delete workout?'), message: t('This removes it from your history for good.'), confirmText: t('Delete'), danger: true, onConfirm: async () => {
        const account = useStore.getState().getActiveLocalScope?.()?.kind === 'account'
        update(s => {
          s.workouts = s.workouts.filter(x => x.id !== w.id)
          if (account) s._pendingWorkoutDeletes = [...new Set([...(s._pendingWorkoutDeletes || []), w.id])]
        })
        await flushLocalSave()
        close()
        toast(t('Workout deleted'))
      } })}>{t('Delete workout')}</Button>
    </div>
  </>
}
export const workoutDetailSheet = w => ui().openSheet(close => <WorkoutDetail w={w} close={close} />)

/* ============================ calendar ============================ */
function Calendar({ start, close }) {
  const st = useStore(s => s.S)
  const [cur, setCur] = useState(() => { const d = start ? new Date(start) : new Date(); d.setDate(1); return d })
  const y = cur.getFullYear(), mo = cur.getMonth()
  const byDay = {}
  st.workouts.forEach(w => (byDay[w.d] = byDay[w.d] || []).push(w))
  const startOffset = (new Date(y, mo, 1).getDay() + 6) % 7
  const daysIn = new Date(y, mo + 1, 0).getDate()
  const monthWs = st.workouts.filter(w => w.d.startsWith(y + '-' + String(mo + 1).padStart(2, '0')))
  const monthVol = monthWs.reduce((a, w) => a + (w.vol || 0), 0)
  const monthMs = monthWs.reduce((a, w) => a + workoutDuration(w), 0)
  const cells = []
  for (let i = 0; i < startOffset; i++) cells.push(<div key={'e' + i} />)
  for (let d = 1; d <= daysIn; d++) {
    const iso = y + '-' + String(mo + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')
    const ws = byDay[iso], effId = effectiveRoutineId(st, iso), ovr = st.dayPlan[iso] !== undefined
    const dotCls = ws ? 'done' : ovr && effId ? 'ovr' : effId ? 'plan' : ''
    cells.push(<button key={d} className={'cal-d' + (ws ? ' has' : '') + (iso === todayISO() ? ' today' : '')} onClick={() => {
      if (!ws) { close(); dayOverrideSheet(iso); return }
      if (ws.length === 1) { close(); workoutDetailSheet(ws[0]); return }
      close(); ui().openSheet(c2 => <><h3>{fmtDate(iso, true)}</h3><div className="list">{ws.map(w => <WorkoutRow key={w.id} w={w} onClick={() => { c2(); workoutDetailSheet(w) }} />)}</div></>)
    }}><span>{d}</span><i className={dotCls} /></button>)
  }
  return <>
    <div className="row between" style={{ marginBottom: 2 }}>
      <button className="iconbtn" onClick={() => setCur(new Date(y, mo - 1, 1))} aria-label={t('Previous month')}><Icon name="chevronLeft" /></button>
      <h3 style={{ margin: 0 }}>{t(MONTHS_LONG[mo])} {y}</h3>
      <button className="iconbtn" onClick={() => setCur(new Date(y, mo + 1, 1))} aria-label={t('Next month')}><Icon name="chevronRight" /></button>
    </div>
    <div className="small muted" style={{ textAlign: 'center' }}>{monthWs.length ? `${t(monthWs.length === 1 ? '{0} workout' : '{0} workouts', monthWs.length)} · ${fmtDur(monthMs)} · ${fmtTrainingVolume(monthVol, st.displayUnit || 'kg')}` : t('No workouts this month')}</div>
    <div className="cal-grid">{['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(l => <div key={l} className="cal-h">{t(l)}</div>)}{cells}</div>
    <div className="cal-legend">
      <span><i style={{ background: 'var(--acc)' }} />{t('Trained')}</span>
      <span><i style={{ background: 'var(--label-3)' }} />{t('Planned')}</span>
      <span><i style={{ background: 'var(--orange)' }} />{t('Rescheduled')}</span>
    </div>
    <div className="small dim" style={{ textAlign: 'center', marginTop: 10 }}>{t('Tap a trained day for details · tap any other day to plan a session')}</div>
  </>
}
export const calendarSheet = start => ui().openSheet(close => <Calendar start={start} close={close} />)

/* shared small workout row (used in lists) */
export function WorkoutRow({ w, onClick = undefined }) {
  const st = useStore(s => s.S)
  return <div className="workout-row-shell">
    <button type="button" className={'item workout-row' + (w.prs?.length ? ' has-pr' : '')} onClick={onClick}>
    <span className="lrow-i workout-row-icon"><WorkoutMuscleThumb workout={w} body={st.body} /></span>
    <div className="grow"><div className="tt">{w.name}</div>
      <div className="ss">{[fmtHistoryDate(w.d), ...durPart(workoutDuration(w)), t('{0} sets', setsDone(w)), fmtTrainingVolume(w.vol, st.displayUnit || 'kg')].join(' · ')}</div>
      {w.note && <div className="workout-row-note">{w.note}</div>}</div>
    <Icon name="chevronRight" className="chev" />
    </button>
    {w.prs && w.prs.length > 0 && <MetricInfoButton className="pr" label={<><Icon name="trophy" />{w.prs.length} {getLang() === 'pt' ? 'RP' : 'PR'}</>} description="Recorde pessoal: você superou sua melhor marca anterior neste treino." />}
  </div>
}

/* ============================ workout lifecycle ============================ */
function stopWorkoutExecution() {
  const ui = useUI.getState()
  ui.stopRest(false)
  ui.stopWork()
  ui.stopManualSet()
}
export function startFlow(routineId, professionalExecutionId = null) {
  if (!canWriteActiveSession(storageKeyForScope(useStore.getState().getActiveLocalScope()))) { useUI.getState().toast(t('Another tab is controlling this workout. Close it and return here to continue.')); return false }
  if (useStore.getState().hasPendingSessionCompletion?.()) {
    void useStore.getState().flushSessionRecovery()
    return false
  }
  const st = S()
  const routine = resolvePeriodizedPlan(st, todayISO())?.routine?.id === routineId ? resolvePeriodizedPlan(st, todayISO()).routine : st.routines.find(r => r.id === routineId)
  if (blocksPendingExercises(routine?.ex, routine?.assigned)) return false
  if (shouldWeighBeforeWorkout(st)) {
    bwSheet({ required: true, onDone: bw => beginWorkout(routineId, bw, professionalExecutionId) })
  } else {
    const bw = hasWeighedToday(st) ? lastBW(st)?.w : null
    beginWorkout(routineId, bw ?? null, professionalExecutionId)
  }
}
export function repeatLastWorkout() {
  const st = S()
  const last = st.workouts[st.workouts.length - 1]
  if (!last) return false
  return repeatWorkout(last)
}
export function repeatWorkout(workout) {
  if (!workout) return false
  if (blocksPendingExercises(workout.entries)) return false
  if (useStore.getState().hasPendingSessionCompletion?.()) {
    void useStore.getState().flushSessionRecovery()
    return false
  }
  const st = S()
  const begin = () => {
    const current = S()
    const launch = bw => beginWorkoutFromHistory(workout, bw)
    if (shouldWeighBeforeWorkout(current)) bwSheet({ required: true, onDone: launch })
    else launch(hasWeighedToday(current) ? lastBW(current)?.w : null)
  }
  if (st.active) {
    confirmSheet({
      title: t('Discard workout?'),
      message: t('The sets you logged in this session will be lost.'),
      confirmText: t('Repeat {0}', workout.name),
      danger: true,
      onConfirm: () => {
        const continueWith = result => {
        if (!['idle', 'saved'].includes(result?.state)) {
          void useStore.getState().flushSessionRecovery()
          return false
        }
        begin()
        return true
        }
        const result = abandonWorkout()
        return result && typeof result.then === 'function' ? result.then(continueWith) : continueWith(result)
      },
    })
  } else begin()
  return true
}
function blocksPendingExercises(entries = [], assigned = false) {
  if (!entries.some(entry => assigned ? !isAvailableExercise(entry.id) : isPendingExercise(entry.id))) return false
  useUI.getState().toast(t(UNAVAILABLE_EXERCISE_MESSAGE))
  return true
}
function beginWorkoutFromHistory(workout, bw) {
  if (!canWriteActiveSession(storageKeyForScope(useStore.getState().getActiveLocalScope()))) { useUI.getState().toast(t('Another tab is controlling this workout. Close it and return here to continue.')); return false }
  if (blocksPendingExercises(workout.entries)) return false
  const st = S()
  const entries = (workout.entries || []).map(entry => {
    const historicalSets = resetHistoricalSets(entry.sets || [])
    const workSetCount = historicalSets.filter(set => !isWarmupRow(set)).length
    const full = { ...defaultConfig(entry.id), ...(entry.target || {}), sets: Math.max(1, workSetCount || entry.target?.sets || 1), id: entry.id }
    return snapshotSessionExercise({
      id: entry.id,
      sg: entry.sg,
      ...(entry.muscleSnapshot ? { muscleSnapshot: entry.muscleSnapshot } : {}),
      target: { ...full },
      plan: null,
      sets: historicalSets.length ? historicalSets : buildSets(st, full, { preferLast: true }),
    })
  })
  stopWorkoutExecution()
  update(state => {
    queueAbandon(state)
    state.active = { id: crypto.randomUUID(), d: todayISO(), start: null, durationMs: 0, routineId: null, name: workout.name || t('Freestyle'), bw: bw || null, cur: 0, entries,
      comparison: createTrainingComparison(entries, 'repeat') }
  })
  void useStore.getState().startSessionRecovery(S().active)
  nav('/workout')
}
export function beginWorkout(routineId, bw, professionalExecutionId = null) {
  if (!canWriteActiveSession(storageKeyForScope(useStore.getState().getActiveLocalScope()))) { useUI.getState().toast(t('Another tab is controlling this workout. Close it and return here to continue.')); return false }
  if (routineId && navigator.onLine !== false) {
    import('./lib/exercise-preloader.js').then(({ preloadExerciseSpritesByIds }) => {
      const routine = S().routines?.find(x => x.id === routineId)
      if (routine?.ex) {
        preloadExerciseSpritesByIds(routine.ex.map(e => e.id).filter(Boolean)).catch(() => {})
      }
    }).catch(() => {})
  }
  if (useStore.getState().hasPendingSessionCompletion?.()) {
    void useStore.getState().flushSessionRecovery()
    return false
  }
  const st = S()
  const period = resolvePeriodizedPlan(st, todayISO())
  const prescribedPeriod = period?.routine?.id === routineId ? period : null
  const r = prescribedPeriod?.routine || (routineId ? st.routines.find(x => x.id === routineId) : null)
  if (blocksPendingExercises(r?.ex, r?.assigned)) return false
  // The prescription is applied as the session is built, so you walk up to the bar with the
  // right weight already on the screen instead of being told about it afterwards. `plan` is
  // kept on the entry purely so the workout can explain the number it chose.
  const entries = (r?.assigned ? assignedSessionEntries(r) : (r ? r.ex : []).map(cfg => {
    const plan = prescribedPeriod ? null : nextPrescription(st, cfg, r)
    return { id: cfg.id, sg: cfg.sg, target: { ...cfg }, plan, sets: applyPrescription(buildSets(prescribedPeriod ? { ...st, workouts: [], exWeights: {} } : st, cfg), plan) }
  })).map(entry => snapshotSessionExercise(entry))
  stopWorkoutExecution()
  update(s => {
    queueAbandon(s)
    const executionId = r?.assigned ? (professionalExecutionId || crypto.randomUUID()) : null
    s.active = { id: crypto.randomUUID(), d: todayISO(), start: null, durationMs: 0, routineId, name: r ? routineName(r) : t('Freestyle'), bw: bw || null, cur: 0, entries, professionalExecutionId: executionId,
      ...(prescribedPeriod ? { periodization: structuredClone(prescribedPeriod.metadata) } : {}),
      comparison: createTrainingComparison(entries, r?.assigned ? 'professional' : r ? 'personal' : 'freestyle'),
      ...(r?.assigned ? { assignmentId: r.assignmentId, programVersionId: r.programVersionId, assignedDayKey: r.assignedDayKey, prescribedEntries: structuredClone(r.ex), massUnit: 'kg' } : {}) }
    if (executionId) enqueueProfessionalEvent(s, { accountId: useStore.getState().getActiveLocalScope().userId, executionId, assignmentId: r.assignmentId, type: 'start', dayKey: r.assignedDayKey, payload: { source: 'professional-program', workoutId: s.active.id, prescription: s.active.prescribedEntries, comparison: s.active.comparison, ...(s.active.periodization ? { periodization: s.active.periodization } : {}), massUnit: 'kg' } })
  })
  void useStore.getState().startSessionRecovery(S().active)
  flushEvents()
  nav('/workout')
}
const flushEvents = () => flushProfessionalEvents({ client: getBrowserSupabaseClient(), store: useStore, userId: useStore.getState().getActiveLocalScope().userId })
function queueAbandon(state) {
  const active = state.active
  if (!active?.professionalExecutionId) return
  enqueueProfessionalEvent(state, { accountId: useStore.getState().getActiveLocalScope().userId, executionId: active.professionalExecutionId, type: 'abandon', payload: { source: 'professional-program', workoutId: active.id, prescription: active.prescribedEntries, entries: active.entries, ...(active.comparison ? { comparison: active.comparison } : {}), ...(active.flex ? { flex: active.flex } : {}), ...(active.periodization ? { periodization: active.periodization } : {}), massUnit: 'kg' } })
}
export function abandonWorkout() {
  if (!canWriteActiveSession(storageKeyForScope(useStore.getState().getActiveLocalScope()))) { useUI.getState().toast(t('Another tab is controlling this workout. Close it and return here to continue.')); return false }
  stopWorkoutExecution()
  const active = S().active
  const request = active
    ? useStore.getState().abandonSessionRecovery({ reason: 'discarded', workoutId: active.id })
    : { state: 'idle', pending: 0 }
  update(state => { queueAbandon(state); state.active = null })
  flushEvents()
  return request
}
function TopWeight({ entryIdx, close, sheetId }) {
  const st = useStore(s => s.S)
  const action = useLocalSheetSave(sheetId)
  const A = st.active
  // The workout can end underneath this sheet: finishing from the last exercise clears
  // `active`, and this re-renders before the sheet is torn down. Everything below is
  // read defensively and the sheet dismisses itself — reading A.entries straight took
  // the whole app down with it. Hooks still run unconditionally, so the bail-out has
  // to sit after every one of them.
  const entry = A ? A.entries[entryIdx] : null
  const ex = entry && EXIDX[entry.id]
  const maxSet = entry ? Math.max(0, ...entry.sets.filter(s => s.done && !isWarmupRow(s)).map(s => s.w || 0)) : 0
  const prevBest = entry ? Math.max((st.exWeights[entry.id] || {}).w || 0, bestWeightFor(st, entry.id)) : 0
  const [v, setV] = useState(entry ? (Math.max(maxSet, prevBest) || entry.target.weight || 0) : 0)
  useEffect(() => { if (!entry) close() }, [close, entry])

  const units = supersetUnits(A ? A.entries : [])
  const unit = entry ? unitOf(units, entryIdx) : []
  const unitDone = !!entry && unit.every(i => A.entries[i].sets.every(s => s.done))
  const unitIdx = units.findIndex(u => u === unit)
  const isLastUnit = unitIdx === units.length - 1
  if (!entry || !ex) return null

  const commit = advance => action.run(() => {
    if (!validInputWeight(v, st.displayUnit || 'kg', true)) { toast(t('Enter a valid weight')); return false }
    const n = roundedInputWeight(v, st.displayUnit || 'kg')
    if (!isFinite(n) || n < 0) { toast(t('Enter a valid weight')); return false }
    update(s => {
      s.active.entries[entryIdx].topW = n
      const cur = s.exWeights[entry.id]
      s.exWeights[entry.id] = { w: Math.max(n, cur ? cur.w : 0), d: todayISO() }
    })
    const active = S().active
    if (active) void useStore.getState().queueSessionOperation({ payload: { active } })
  }, () => {
    close()
    if (advance && unitDone) {
      if (isLastUnit) workoutCompleteSheet()               // whole workout done → finish/continue prompt
      else update(s => { s.active.cur = units[unitIdx + 1][0] })
    } else toast(t('Tracked — next time starts at {0}', fmtNum(toDisplayMass(S().exWeights[entry.id].w, st.displayUnit || 'kg')) + ' ' + (st.displayUnit || 'kg')))
  })
  return <>
    <h3 className="capitalize row" style={{ gap: 8 }}><Icon name="checkCircle" style={{ color: 'var(--acc-text)' }} />{t('{0} done', exerciseName(ex))}</h3>
    <div className="muted small">{t('Confirm the weight you worked with — your highest becomes the default next time.')}{!unitDone && unit.length > 1 ? ' ' + t('Then finish the superset partner.') : ''}</div>
    <fieldset disabled={action.needsPersistence} style={{ display: 'contents' }}><WeightInput value={v} setValue={setV} unit={st.displayUnit || 'kg'} allowZero /></fieldset>
    <div style={{ height: 10 }} />
    {prevBest > 0 ? <div className="small dim" style={{ textAlign: 'center', marginBottom: 12 }}>{t('Previous best:')} {fmtNum(toDisplayMass(prevBest, st.displayUnit || 'kg'))} {st.displayUnit || 'kg'}{maxSet > prevBest && <span style={{ color: 'var(--yellow)' }}> — {t('new record!')}</span>}</div> : <div style={{ height: 4 }} />}
    {action.error && <FppActionFeedback state="error">{action.error}</FppActionFeedback>}
    {unitDone ? <>
      <Button feedback="persistence" variant="primary" trailingIcon={isLastUnit ? null : 'chevronRight'} onAction={action.needsPersistence ? action.retry : () => commit(true)} onSuccess={action.complete} onError={action.onError} loadingLabel={t('Salvando…')} successLabel={t('Saved')}>{action.needsPersistence ? t('Tentar novamente') : isLastUnit ? t('Save') : t('Save & next exercise')}</Button>
      <div style={{ height: 8 }} /><Button variant="ghost" className="dim" disabled={action.needsPersistence} onAction={() => commit(false)} onSuccess={action.complete} onError={action.onError}>{t('Just close')}</Button>
    </> : <Button feedback="persistence" variant="primary" onAction={action.needsPersistence ? action.retry : () => commit(false)} onSuccess={action.complete} onError={action.onError} loadingLabel={t('Salvando…')} successLabel={t('Saved')}>{action.needsPersistence ? t('Tentar novamente') : t('Save weight')}</Button>}
  </>
}
export const topWeightSheet = entryIdx => { let sheetId; const h = ui().openSheet((close, context) => <TopWeight entryIdx={entryIdx} sheetId={context?.id || sheetId} close={close} />); sheetId = h.id; return h }

// The last-set prompt is also the final save, with a note and a way to keep training.
export const workoutCompleteSheet = () => workoutFinishNoteSheet()

function WorkoutFinishNote({ close, sheetId }) {
  const active = useStore(s => s.S.active)
  const completed = setsDoneActive(active)
  const total = active?.entries.reduce((count, entry) => count + entry.sets.length, 0) || 0
  const endedEarly = completed < total || !completed
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const attempt = useRef(null)
  return <div className="workout-finish-note">
    <div className="finish-summary-heading">
      <Icon name="pencil" />
      <div><h3>{endedEarly ? t('Encerrar treino mais cedo?') : t('Finish workout')}</h3><span>{t('{0} sets', completed + '/' + total)} · {t('Registre algo rápido sobre este treino para consultar no histórico.')}</span></div>
    </div>
    <label className="workout-finish-note-field" htmlFor="workout-finish-note">{t('Nota curta (opcional)')}</label>
    <textarea
      disabled={saving || !!attempt.current}
      id="workout-finish-note"
      className="input"
      maxLength={500}
      rows={3}
      value={note}
      placeholder={t('Ex.: aumentei a carga com boa execução.')}
      onChange={event => setNote(event.target.value)}
    />
    <div className="workout-finish-note-count">{note.length}/500</div>
    {error && <FppActionFeedback state="error">{error}</FppActionFeedback>}
    <Button variant="primary" icon="flag" onAction={async () => {
      setSaving(true); setError('')
      const lock = value => useUI.setState(state => ({ sheets: state.sheets.map(sheet => sheet.id === sheetId ? {...sheet,locked:value} : sheet) }))
      lock(true)
      try { return await doFinishWorkout(note, attempt) } finally { setSaving(false); lock(!!attempt.current?.queued) }
    }} onError={() => setError(t('Não foi possível salvar neste dispositivo. Tente novamente.'))} onSuccess={result => {
      if(!result||typeof result!=='object'||!('w' in result)||!('prs' in result))return
      close()
      ui().openSheet(nextClose => <FinishSummary {...result} close={nextClose} />, { kind: 'center', locked: true })
    }}>{error ? t('Tentar novamente') : endedEarly ? t('Salvar e encerrar') : t('Finish workout')}</Button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" disabled={saving || !!attempt.current} onClick={close}>{t('Continue workout')}</Button>
  </div>
}

const workoutFinishNoteSheet = () => ui().openSheet((close, context) => <WorkoutFinishNote close={close} sheetId={context.id} />, { kind: 'center' })

const TrainingCheckinSummary = lazy(() => import('./components/training/checkin/TrainingCheckinSummary.jsx'))

function FinishSummary({ w, prs, e1prs = [], close }) {
  const st = useStore(s => s.S)
  return <div className="finish-summary">
    <div className="finish-summary-heading">
      <FppStatusAnimation className="icn" state="success" />
      <div><h3>{w.endedEarly ? t('Treino salvo · encerrado mais cedo') : t('Workout complete!')}</h3><span>{fmtDate(w.d, true)}</span></div>
    </div>
    <div className="finish-metrics">
      <div className="finish-metric"><div className="l">{t('Duration')}</div><div className="v">{fmtDur(workoutDuration(w))}</div></div>
      <div className="finish-metric"><div className="l">{t('Exercises')}</div><div className="v">{w.entries.filter(entry => entry.sets.some(set => set.done)).length}</div></div>
      <div className="finish-metric"><div className="l">{t('Volume')}</div><div className="v">{fmtTrainingVolume(w.vol, st.displayUnit || 'kg').replace(/^Volume: /, '')}</div></div>
      <div className="finish-metric"><div className="l">{t('Sets')}</div><div className="v">{setsDone(w)}</div></div>
      
    </div>
    {w.note && <div className="workout-note finish-note"><strong>{t('Sua nota')}</strong><p>{w.note}</p></div>}
    {(prs.length > 0 || e1prs.length > 0) && <div style={{ textAlign: 'left', marginBottom: 12 }}>
      {prs.map(id => <div key={id} className="small accent capitalize row" style={{ gap: 5 }}><Icon name="trophy" style={{ fontSize: 13 }} />{t('New PR:')} {EXIDX[id] ? exerciseName(EXIDX[id]) : id}</div>)}
      {e1prs.map(p => <div key={p.id} className="small accent capitalize row" style={{ gap: 5 }}><Icon name="chartLine" style={{ fontSize: 13 }} />{t('Best estimated 1RM:')} {(EXIDX[p.id] || {}).n || p.id} · {fmtNum(toDisplayMass(p.est, st.displayUnit || 'kg'))} {st.displayUnit || 'kg'}</div>)}
    </div>}
    <Suspense fallback={null}><TrainingCheckinSummary workoutId={w.id} mode="finish" closeCurrent={close} onReturn={() => ui().openSheet(nextClose => <FinishSummary w={w} prs={prs} e1prs={e1prs} close={nextClose} />, { kind: 'center', locked: true })} /></Suspense>
    <div style={{ height: 14 }} />
    <div className="fpp-action-group">
      <Button variant="tinted" icon="person" onClick={() => { close(); nav(trainingComparisonHref(w.id)) }}>{t('Ver mapa do treino')}</Button>
      <Button variant="ghost" icon="calendar" onClick={() => { close(); nav(weeklyHref(w.end ?? w.d, st.profile?.timeZone || st.reminder?.tz)) }}>{t('View my week')}</Button>
      <Button variant="secondary" icon="instagram" onClick={() => workoutShareSheet(w)}>{t('Compartilhar treino')}</Button>
      <Button variant="primary" icon="house" onClick={() => { close(); nav('/home') }}>{t('Home')}</Button>
    </div>
  </div>
}
export function finishWorkout() {
  const A = S().active
  if (!A) return
  workoutFinishNoteSheet()
}
async function doFinishWorkout(note, attempt) {
  if (attempt.current?.mutated) {
    if (!useStore.getState().isScopeCurrent(attempt.current.scope)) return false
    if (!await useStore.getState().flushPersistence()) throw new Error('local-write-failed')
    return useStore.getState().isScopeCurrent(attempt.current.scope) ? attempt.current.result : false
  }
  if (!canWriteActiveSession(storageKeyForScope(useStore.getState().getActiveLocalScope()))) { useUI.getState().toast(t('Another tab is controlling this workout. Close it and return here to continue.')); return false }
  const session = S().active
  const scope = useStore.getState().getScopeToken?.()
  await useUI.getState().settleTimer()
  if (scope && !useStore.getState().isScopeCurrent?.(scope)) return false
  if (S().active?.id !== session?.id || S().active?.start !== session?.start) return false
  if (!canWriteActiveSession(storageKeyForScope(useStore.getState().getActiveLocalScope()))) return false
  const st = S()
  const A = st.active
  if (!A) return false
  const totalSets = A.entries.reduce((count, entry) => count + entry.sets.length, 0)
  const endedEarly = !setsDoneActive(A) || setsDoneActive(A) < totalSets
  const prs = []
  const e1prs = []
  A.entries.forEach(e => {
    const mx = Math.max(0, ...e.sets.filter(s => s.done && !isWarmupRow(s)).map(s => s.w))
    if (mx > 0 && mx > bestWeightFor(st, e.id)) prs.push(e.id)
    // A heavier estimate without a heavier top set is its own kind of progress —
    // same weight for more reps. Reported separately so it can't be read as a load PR.
    const rec = is1RMRecord(st, e.id, e)
    if (rec && !prs.includes(e.id)) e1prs.push({ id: e.id, ...rec })
  })
  const w = attempt.current?.result.w || buildCompletedWorkout(A, {
    end: Date.now(),
    prs,
    endedEarly,
    note,
    snapshotFor: e => e.muscleSnapshot || exerciseMuscleSnapshot(EXIDX[e.id]),
  })
  Object.assign(w, {vol: workoutVolume(w) })
  if (!attempt.current) attempt.current = { scope, result: { w, prs, e1prs }, operationId: crypto.randomUUID(), queued: false, mutated: false }
  if (!attempt.current.queued) {
    // completeSessionRecovery persists the journal synchronously before its network Promise.
    const sync = useStore.getState().completeSessionRecovery({
    workout: w,
    endedEarly,
    durationMs: w.durationMs,
    entries: A.entries,
    ...(w.note ? { note: w.note } : {}),
    }, attempt.current.operationId)
    attempt.current.queued = true
    void Promise.resolve(sync).catch(() => { /* Recovery owner retains and retries the durable journal. */ })
  }
  update(s => {
    w.entries.forEach(e => {
      const mx = Math.max(0, ...e.sets.filter(x => x.done && !isWarmupRow(x)).map(x => x.w || 0), e.topW || 0)
      if (mx > 0) { const cur = s.exWeights[e.id]; if (!cur || mx > cur.w) s.exWeights[e.id] = { w: mx, d: w.d } }
    })
    if (!s.workouts.some(item => item.id === w.id)) s.workouts.push(w)
    if (A.professionalExecutionId) enqueueProfessionalEvent(s, { accountId: useStore.getState().getActiveLocalScope().userId, executionId: A.professionalExecutionId, type: 'complete', payload: { source: 'professional-program', workoutId: w.id, workoutName: w.name, start: w.start, end: w.end, durationMs: w.durationMs, massUnit: 'kg', prescription: A.prescribedEntries, entries: A.entries, ...(w.comparison ? { comparison: w.comparison } : {}), ...(A.flex ? { flex: A.flex } : {}), ...(A.periodization ? { periodization: A.periodization } : {}) } })
    s.active = null
  })
  attempt.current.mutated = true
  if (!await useStore.getState().flushPersistence()) throw new Error('local-write-failed')
  if (!useStore.getState().isScopeCurrent(scope)) return false
  flushEvents()
  beep(snd(), 880, 0.15); beep(snd(), 1100, 0.15, 0.18); beep(snd(), 1320, 0.3, 0.36)
  return attempt.current.result
}
