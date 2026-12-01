import { thresholdsOf } from '../lib/training-comparison.js'
import { toDisplayMass } from '../lib/mass.js'
import { fmtNum } from '../lib/format.js'
import { calendarDate } from '../lib/weekly-progress-calendar.js'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import { Button } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import BodyMap, { BodyMapLegend } from '../components/BodyMap.jsx'
import WeeklyPerformanceSummary from '../components/training/weekly/WeeklyPerformanceSummary.jsx'
import { useStore } from '../store/useStore.js'
import { t, dateLocale } from '../lib/i18n.js'
import { useTrainingCycles } from '../lib/use-training-cycles.js'
import { useWeeklyHistory } from '../lib/use-weekly-history.js'
import { useTrainingCheckins } from '../lib/training-checkin-state.js'
import { CHECKIN_REASON_LABELS } from '../lib/training-checkin-data.js'
import { completedWeeklyHistory, weeklyWorkoutMetrics } from '../lib/weekly-progress-core.js'
import { weeklyExerciseCatalog } from '../lib/exercises.js'
import { normalizeTrainingCycle, validateTrainingCycle, buildCycleTimeline, getCycleProgress, getEffectiveCycleState, hasCycleStarted, isCycleBlockStarted, buildCycleReview, buildBlockReview } from '../lib/training-periodization.js'
import '../training-periodization.css'

const TYPES = ['adaptation', 'hypertrophy', 'strength', 'endurance', 'maintenance', 'deload', 'custom']
const TYPE_LABELS = ['Adaptation', 'Hypertrophy', 'Strength', 'Endurance', 'Maintenance', 'Deload', 'Custom']
const STEPS = ['Cycle information', 'Training blocks', 'Block plans', 'Review and activate']
const clone = value => JSON.parse(JSON.stringify(value))
const today = zone => calendarDate(new Date(), zone)
const uid = () => crypto.randomUUID()
const makeBlock = (weeks = 1, type = 'custom') => ({ id: uid(), name: t(TYPE_LABELS[TYPES.indexOf(type)] || 'Training block'), type, weeks, description: '', plan: { routines: [], week: {} }, progression: { mode: 'manual' }, goals: '', notes: '' })
function newCycle(template) {
  const blocks = template === 8 ? [makeBlock(1, 'adaptation'), makeBlock(6, 'hypertrophy'), makeBlock(1, 'deload')] : template === 12 ? [makeBlock(2, 'adaptation'), makeBlock(4, 'hypertrophy'), makeBlock(5, 'strength'), makeBlock(1, 'deload')] : [makeBlock()]
  return normalizeTrainingCycle({ id: uid(), name: '', goal: '', description: '', startDate: today(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, status: 'draft', blocks, pauses: [], reviews: [] })
}
const blockName = block => block.name || t(TYPE_LABELS[TYPES.indexOf(block.type)] || 'Training block')
const dateText = date => date ? new Date(`${String(date).slice(0, 10)}T12:00:00`).toLocaleDateString(dateLocale()) : '—'

function Metrics({ review }) {
  const metrics = review.metrics || {}
  return <div className="period-metrics">{[['Workouts', metrics.workouts], ['Completed sets', metrics.completedSets], ['Training minutes', metrics.durationSeconds == null ? null : Math.round(metrics.durationSeconds / 60)], ['Active days', metrics.activeDays]].map(([label, value]) => <div key={label}><strong>{value ?? '—'}</strong><span>{t(label)}</span></div>)}</div>
}

const PROFESSIONAL_HISTORY = { workouts: [], availability: { historyComplete: false }, exerciseCatalog: weeklyExerciseCatalog() }
const EMPTY_CHECKINS = { records: {} }
export default function TrainingPeriodization(props) {
  return props.professional ? <PeriodizationView {...props} history={PROFESSIONAL_HISTORY} checkins={EMPTY_CHECKINS} /> : <PersonalPeriodization {...props} />
}
function PersonalPeriodization(props) {
  const history = useWeeklyHistory(navigator.onLine), checkins = useTrainingCheckins()
  return <PeriodizationView {...props} history={history} checkins={checkins} />
}
function PeriodizationView({ professional = false, plans = [], templates = [], authorizedWorkouts = PROFESSIONAL_HISTORY.workouts, history, checkins }) {
  const params = useParams(), nav = useNavigate()
  const repository = useTrainingCycles({ studentId: professional ? params.studentId : undefined, professional })
  const { cycles: storedCycles = [], loading, online, error, save, scopeKey } = repository
  const cycles = professional && !params.studentId ? storedCycles.filter(item => item.status === 'draft') : storedCycles
  const S = useStore(state => state.S)
  const [editor, setEditor] = useState(null), [step, setStep] = useState(0)
  const [selected, setSelected] = useState(null), [reviewBlock, setReviewBlock] = useState(null)
  const [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [confirmation, setConfirmation] = useState(null)
  const [reviewNote, setReviewNote] = useState(''), [reviewAction, setReviewAction] = useState('keep')
  const [editorScope, setEditorScope] = useState(scopeKey)
  const [comparisonIds, setComparisonIds] = useState(['', ''])
  const cycle = cycles.find(item => item.id === selected)
  const draft = editorScope === scopeKey ? editor : null
  const timeline = draft ? buildCycleTimeline(draft) : cycle ? buildCycleTimeline(cycle) : []
  const coverage = useMemo(() => ({ complete: !professional && history.availability.historyComplete, dayPlan: S.dayPlan, dayPlanScopes: S.dayPlanScopes, exerciseCatalog: history.exerciseCatalog }), [professional, history.availability.historyComplete, S.dayPlan, S.dayPlanScopes, history.exerciseCatalog])
  const workouts = useMemo(() => professional ? authorizedWorkouts : history.workouts.map(workout => ({ ...workout, checkin: checkins.records[workout.id] })), [professional, authorizedWorkouts, history.workouts, checkins.records])
  const canReview = !professional || Boolean(params.studentId)
  const review = useMemo(() => cycle && canReview && !draft ? (reviewBlock ? buildBlockReview(buildCycleTimeline(cycle).find(block => block.id === reviewBlock), workouts, coverage) : buildCycleReview(cycle, workouts, coverage)) : null, [cycle, canReview, draft, reviewBlock, workouts, coverage])
  const effectiveState = cycle ? getEffectiveCycleState(cycle) : null
  const editingCycle = cycles.find(item => item.id === draft?.id)
  const originalCycle = editingCycle?.confirmedVersion || editingCycle
  const editable = block => !originalCycle || !buildCycleTimeline(originalCycle).some(item => item.id === block.id && isCycleBlockStarted(originalCycle,item))
  const update = values => setEditor(current => ({ ...current, ...values }))
  const updateBlock = (id, values) => setEditor(current => ({ ...current, blocks: current.blocks.map(block => {
    if (block.id !== id) return block
    const next = { ...block, ...values }
    if (values.weeks && next.progression?.mode === 'volume') next.progression = { ...next.progression, weeklySets: Array.from({ length: values.weeks }, (_, i) => next.progression.weeklySets?.[i] || 3) }
    return next
  }) }))
  const begin = value => { setEditor(clone(value)); setEditorScope(scopeKey); setStep(0); setMessage(''); setConfirmation(null) }
  function duplicateCycle(source, clearPlans = false) {
    begin(normalizeTrainingCycle({ id: uid(), name: source.name, goal: source.goal, description: source.description, startDate: today(), timeZone: source.timeZone, status: 'draft', revision: 0, blocks: source.blocks.map(block => ({ id: uid(), name: block.name, type: block.type, weeks: block.weeks, description: block.description, progression: clone(block.progression || { mode: 'manual' }), goals: clone(block.goals || ''), notes: block.notes || '', plan: clearPlans ? { routines: [], week: {} } : clone(block.plan) })), pauses: [], reviews: [] }))
  }
  async function persist(value, close = true) {
    if (professional && !params.studentId) value = { ...value, status: 'draft' }
    const validation = validateTrainingCycle(value)
    const progressionValid = value.blocks.every(block => {
      const p = block.progression || {}
      return (p.repsMin == null || Number.isInteger(p.repsMin) && p.repsMin >= 1 && p.repsMin <= 100) && (p.repsMax == null || Number.isInteger(p.repsMax) && p.repsMax >= 1 && p.repsMax <= 100) && (p.repsMin == null || p.repsMax == null || p.repsMin <= p.repsMax) && (p.increment == null || Number.isFinite(p.increment) && p.increment >= 0) && (p.mode !== 'volume' || Array.isArray(p.weeklySets) && p.weeklySets.length === block.weeks && p.weeklySets.every(sets => Number.isInteger(sets) && sets >= 1 && sets <= 100))
    })
    if (!validation.valid || !progressionValid) { setMessage(!progressionValid ? t('Progression') : validation.errors.map(item => t(item)).join(' · ')); return }
    setBusy(true); setMessage('')
    try {
      const result = await save(value)
      if (close) { setEditor(null); setSelected(result.id) } else setEditor(result)
      setConfirmation(null)
    } catch { setMessage(t('Unable to save cycle')) }
    finally { setBusy(false) }
  }
  async function openRoutine(id) {
    setBusy(true)
    try { await save(draft); nav(`/plan/r/${id}`) }
    catch { setMessage(t('Unable to save cycle')) }
    finally { setBusy(false) }
  }
  function requestStatus(status) {
    const value = { ...(draft || cycle), status }
    const validation = validateTrainingCycle(value)
    if (!validation.valid) { setMessage(validation.errors.map(item => t(item)).join(' · ')); return }
    setConfirmation({ value, status })
  }
  function moveBlock(index, direction) {
    const other = index + direction
    if (!timeline[other] || !editable(timeline[index]) || !editable(timeline[other])) return
    const blocks = [...draft.blocks]; [blocks[index], blocks[other]] = [blocks[other], blocks[index]]; update({ blocks })
  }
  const sources = professional ? plans : [{ id: 'current', name: t('Current training plan'), routines: S.routines || [], week: S.week || {} }]
  const completed = cycles.filter(item => item.status === 'completed')
  const compared = [0, 1].map(index => completed.find(item => item.id === comparisonIds[index]) || completed[index])
  const comparisonCache = useMemo(() => ({workouts,coverage,values:new Map()}), [workouts, coverage])
  const comparisonReviews = comparisonCache.values
  const comparisonValue = (item, key) => {
    if (!comparisonReviews.has(item.id)) comparisonReviews.set(item.id, buildCycleReview(item, workouts, coverage))
    const result = comparisonReviews.get(item.id)
    if (key === 'workouts') return result.metrics?.workouts ?? '—'
    if (key === 'workoutsWeek') return result.weeks ? (result.metrics.workouts / result.weeks).toFixed(1) : '—'
    if (key === 'setsWeek') return result.weeks ? (result.metrics.completedSets / result.weeks).toFixed(1) : '—'
    if (key === 'execution') return result.planning?.completion == null ? '—' : `${Math.round(result.planning.completion)}%`
    const known = completedWeeklyHistory(workouts, new Date(), item.timeZone).filter(workout => workout.periodization?.cycleId === item.id).map(weeklyWorkoutMetrics).filter(metrics => metrics.durationSeconds != null)
    return known.length ? `${Math.round(known.reduce((sum, metrics) => sum + metrics.durationSeconds, 0) / known.length / 60)} ${t('min')}` : '—'
  }
  const comparisonDetails = compared.filter(Boolean).map(item => { if(!comparisonReviews.has(item.id)) comparisonReviews.set(item.id,buildCycleReview(item,workouts,coverage));return comparisonReviews.get(item.id) })
  const comparisonLoads=comparisonDetails.map(result=>Object.fromEntries(Object.entries(result.muscles.actualLoad).map(([id,value])=>[id,value/(result.weeks||1)])))
  const comparisonThresholds=thresholdsOf(Object.fromEntries(comparisonLoads.map((load,index)=>[index,load])))
  const comparableExercises=comparisonDetails.length===2?(comparisonDetails[0].performance.exerciseMetrics||[]).filter(metric=>comparisonDetails[1].performance.exerciseMetrics?.some(other=>other.key===metric.key)):[]
  return <div className="periodization-view fpp-ui-view">
    <AppHeader title={t('Training cycles')} subtitle={t('Plan blocks. Review real training.')} backTo={draft ? undefined : professional ? (params.studentId ? `/professional/students/${params.studentId}` : '/professional') : '/plan'} action={!draft && <Button onClick={() => begin(newCycle(8))}>{t('New cycle')}</Button>} />
    {(error || message) && <p className="period-notice" role="alert">{message || t('Unable to save cycle')}</p>}
    {!online && <p className="period-notice">{t('Offline changes are saved as drafts.')}</p>}
    {professional && <p className="period-notice">{t('Activation requires the student to select this cycle. Private training history is not shown here.')}</p>}
    {professional && params.studentId && !draft && templates.length > 0 && <section className="period-panel period-fields"><label>{t('Cycle templates')}<select value="" onChange={event => { const template = templates.find(item => item.id === event.target.value); if (template) duplicateCycle(template, true) }}><option value="">{t('Select template')}</option>{templates.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}</select></label><p className="period-muted">{t('Choose the authorized student plan again for every block.')}</p></section>}
    {loading && <p role="status">{t('Loading')}</p>}
    {draft ? <>
      <nav className="period-steps" aria-label={t('Cycle editor')}>{STEPS.map((label, index) => <button key={label} aria-current={step === index ? 'step' : undefined} onClick={() => setStep(index)}><span>{index + 1}</span>{t(label)}</button>)}</nav>
      {step === 0 && <section className="period-panel period-fields">
        <label>{t('Cycle name')}<input value={draft.name} onChange={event => update({ name: event.target.value })} maxLength={120} /></label>
        <label>{t('Goal')}<input value={draft.goal || ''} onChange={event => update({ goal: event.target.value })} /></label>
        <label>{t('Start date')}<input type="date" value={draft.startDate} disabled={Boolean(originalCycle && hasCycleStarted(originalCycle))} onChange={event => update({ startDate: event.target.value })} /></label>
        <label>{t('Description')}<textarea value={draft.description || ''} onChange={event => update({ description: event.target.value })} /></label>
        {draft.status === 'draft' && <div className="period-actions">{[8, 12, 0].map(template => <Button key={template} onClick={() => update({ blocks: newCycle(template).blocks })}>{template ? `${template} ${t('weeks')}` : t('Custom cycle')}</Button>)}</div>}
      </section>}
      {step === 1 && <section className="period-blocks">{timeline.map((row, index) => <article className="period-panel" key={row.id}>
        <div className="period-block-heading"><span className="period-number">{index + 1}</span><strong>{blockName(row)}</strong><small>{dateText(row.start)} – {dateText(row.lastDate || row.end)}</small></div>
        <fieldset disabled={!editable(row)} className="period-fields"><label>{t('Block name')}<input value={row.name || ''} onChange={event => updateBlock(row.id, { name: event.target.value })} /></label>
          <label>{t('Block type')}<select value={row.type} onChange={event => updateBlock(row.id, { type: event.target.value })}>{TYPES.map((type, i) => <option key={type} value={type}>{t(TYPE_LABELS[i])}</option>)}</select></label>
          <div className="period-duration"><span>{t('Duration')}</span><Button aria-label={t('Decrease duration')} disabled={row.weeks <= 1} onClick={() => updateBlock(row.id, { weeks: row.weeks - 1 })}>−</Button><strong>{row.weeks} {t('weeks')}</strong><Button aria-label={t('Increase duration')} onClick={() => updateBlock(row.id, { weeks: row.weeks + 1 })}>+</Button></div>
          <label>{t('Description')}<textarea value={row.description || ''} onChange={event => updateBlock(row.id, { description: event.target.value })} /></label>
          <div className="period-actions"><Button disabled={!index || !editable(timeline[index - 1])} onClick={() => moveBlock(index, -1)}>{t('Move up')}</Button><Button disabled={index === timeline.length - 1} onClick={() => moveBlock(index, 1)}>{t('Move down')}</Button><Button onClick={() => update({ blocks: [...draft.blocks, { ...clone(draft.blocks[index]), id: uid() }] })}>{t('Duplicate')}</Button><Button disabled={draft.blocks.length <= 1} onClick={() => update({ blocks: draft.blocks.filter(block => block.id !== row.id) })}>{t('Remove')}</Button></div>
        </fieldset>{!editable(row) && <p className="period-muted">{t('Started blocks are locked. Only future blocks can change.')}</p>}
      </article>)}<Button onClick={() => update({ blocks: [...draft.blocks, makeBlock()] })}>{t('Add block')}</Button></section>}
      {step === 2 && <section className="period-blocks">{timeline.map(row => <article className="period-panel period-fields" key={row.id}><h2>{blockName(row)}</h2><fieldset disabled={!editable(row)} className="period-fields">
        <label>{t('Copy a training plan')}<select value="" onChange={event => { const source = sources.find(item => item.id === event.target.value); if (source) updateBlock(row.id, { plan: clone({ routines: source.routines || [], week: source.week || {}, programVersionId: source.programVersionId, programAssignmentId: source.programAssignmentId }) }) }}><option value="">{t('Select plan')}</option>{sources.map(source => <option key={source.id} value={source.id}>{source.name}</option>)}</select></label>
        <p className="period-muted">{t('A frozen copy preserves the prescription for this block.')}</p><Button aria-pressed={row.plan?.rest === true} onClick={() => updateBlock(row.id, { plan: { routines: [], week: {}, rest: true } })}>{t('Rest')}</Button>
        {(row.plan?.routines || []).map(routine => <div key={routine.id} className="period-routine"><span>{routine.name}</span>{!professional && <Button disabled={busy} onClick={() => openRoutine(routine.id)}>{t('Open routine')}</Button>}</div>)}
        <div className="period-week">{[1, 2, 3, 4, 5, 6, 0].map(day => <label key={day}>{new Intl.DateTimeFormat(dateLocale(), { weekday: 'short' }).format(new Date(2026, 10, 1 + day))}<select value={row.plan?.week?.[day] || ''} onChange={event => updateBlock(row.id, { plan: { ...row.plan, week: { ...row.plan.week, [day]: event.target.value || null } } })}><option value="">{t('Rest')}</option>{(row.plan?.routines || []).map(routine => <option key={routine.id} value={routine.id}>{routine.name}</option>)}</select></label>)}</div>
        <label>{t('Progression')}<select value={row.progression?.mode || 'manual'} onChange={event => updateBlock(row.id, { progression: { ...row.progression, mode: event.target.value, ...(event.target.value === 'volume' ? { weeklySets: Array.from({ length: row.weeks }, (_, i) => row.progression?.weeklySets?.[i] || 3) } : {}) } })}>{['manual', 'reps', 'load', 'volume'].map((mode, i) => <option key={mode} value={mode}>{t(['Manual', 'Repetitions', 'Load', 'Volume'][i])}</option>)}</select></label>
        {['reps', 'load'].includes(row.progression?.mode) && <div className="period-week">{[['repsMin', 'Minimum repetitions'], ['repsMax', 'Maximum repetitions']].map(([field, label]) => <label key={field}>{t(label)}<input type="number" min="1" max="100" step="1" value={row.progression?.[field] ?? ''} onChange={event => updateBlock(row.id, { progression: { ...row.progression, [field]: event.target.value ? Number(event.target.value) : undefined } })} /></label>)}</div>}
        {row.progression?.mode === 'load' && <label>{t('Increment')}<input type="number" min="0" step="0.5" value={row.progression?.increment ?? ''} onChange={event => updateBlock(row.id, { progression: { ...row.progression, increment: Number(event.target.value), unit: row.progression?.unit || 'kg' } })} /></label>}
        {row.progression?.mode === 'reps' && <p className="period-muted">{t('Repetition ranges guide review suggestions. Confirm changes before training.')}</p>}
        {row.progression?.mode === 'volume' && <p className="period-muted">{t('Weekly sets are part of the confirmed prescription before Flex.')}</p>}
        {row.progression?.mode === 'load' && <><label>{t('Unit')}<select value={row.progression.unit || 'kg'} onChange={event => updateBlock(row.id, { progression: { ...row.progression, unit: event.target.value } })}><option value="kg">kg</option><option value="percent">%</option></select></label><p className="period-muted">{t('Load progression is a planning guide. Confirm loads during each workout.')}</p></>}
        {row.progression?.mode === 'volume' && <div className="period-week">{Array.from({ length: row.weeks }, (_, index) => <label key={index}>{t('Week')} {index + 1} · {t('Sets')}<input type="number" min="1" max="100" step="1" required value={row.progression.weeklySets?.[index] ?? 3} onChange={event => { const weeklySets = [...(row.progression.weeklySets || Array(row.weeks).fill(3))]; weeklySets[index] = Number(event.target.value); updateBlock(row.id, { progression: { ...row.progression, weeklySets } }) }} /></label>)}</div>}
        <label>{t('Goal')}<textarea value={row.goals || ''} onChange={event => updateBlock(row.id, { goals: event.target.value })} /></label>
        <label>{t('Notes')}<textarea value={row.notes || ''} onChange={event => updateBlock(row.id, { notes: event.target.value })} /></label>
      </fieldset></article>)}</section>}
      {step === 3 && <section className="period-panel"><h2>{draft.name || t('New cycle')}</h2><p>{draft.goal}</p><Timeline rows={timeline} /><p className="period-muted">{t('Review dates and prescriptions before activation.')}</p>{!professional && <Button disabled={busy || (!online && scopeKey !== 'visitor')} onClick={() => requestStatus(draft.status === 'paused' ? 'paused' : draft.startDate > today(draft?.timeZone || cycle?.timeZone) ? 'scheduled' : 'active')}>{t('Activate cycle')}</Button>}</section>}
      <div className="period-footer"><Button disabled={busy} onClick={() => persist(draft)}>{t(draft.status === 'draft' ? 'Save draft and close' : 'Save changes')}</Button>{step > 0 && <Button onClick={() => setStep(step - 1)}>{t('Back')}</Button>}{step < 3 && <Button onClick={() => setStep(step + 1)}>{t('Continue')}</Button>}</div>
    </> : cycle ? <>
      <section className="period-panel"><div className="period-block-heading"><h2>{cycle.name}</h2><span className="period-status">{t(effectiveState === 'ended' ? 'Cycle period ended' : effectiveState)}</span></div><p>{cycle.goal}</p>{effectiveState === 'paused' && <p className="period-notice">{t('While this cycle is paused, your regular plan remains available.')}</p>}<Timeline rows={timeline} /><progress max="100" value={getCycleProgress(cycle).temporalPercent || 0} /><p className="period-muted">{t('Calendar progress does not measure training adherence.')}</p><div className="period-actions">{!professional && cycle.proposedVersion && <Button onClick={() => { begin({ ...cycle.proposedVersion, revision: cycle.revision, acceptProposedVersionId: cycle.proposedVersion.versionId }); setStep(2) }}>{t('Review and activate')}</Button>}<Button onClick={() => begin(cycle)}>{t('Edit')}</Button><Button onClick={() => duplicateCycle(cycle)}>{t('Duplicate cycle')}</Button>{!professional && ['active', 'paused'].includes(effectiveState) && <Button disabled={!online && scopeKey !== 'visitor'} onClick={() => { const paused = effectiveState === 'paused'; const pauses = clone(cycle.pauses || []); if (paused) { const open = pauses.findLast(item => !item.end); if (open) open.end = today(cycle.timeZone) } else pauses.push({ start: today(cycle.timeZone), end: null }); setConfirmation({ value: { ...cycle, status: paused ? 'active' : 'paused', pauses }, status: paused ? 'active' : 'paused' }) }}>{t(effectiveState === 'paused' ? 'Resume cycle' : 'Pause cycle')}</Button>}{!professional && ['active', 'paused', 'scheduled'].includes(cycle.status) && <><Button disabled={busy} onClick={() => requestStatus('completed')}>{t('Complete cycle')}</Button><Button disabled={busy} onClick={() => requestStatus('cancelled')}>{t('Cancel cycle')}</Button></>}<Button onClick={() => { setSelected(null); setReviewBlock(null) }}>{t('All cycles')}</Button></div></section>
      {canReview && review && <section className="period-panel"><h2>{t('Cycle review')}</h2><select aria-label={t('Review period')} value={reviewBlock || ''} onChange={event => setReviewBlock(event.target.value || null)}><option value="">{t('Entire cycle')}</option>{timeline.map(row => <option value={row.id} key={row.id}>{blockName(row)}</option>)}</select><Metrics review={review} />{!coverage.complete && <p className="period-notice">{t('Partial history. Missing data is not zero.')}</p>}<div className="period-review-lines">{!professional && <p>{t('Adherence')}<strong>{review.adherence?.percentage == null ? '—' : `${Math.round(review.adherence.percentage)}%`}</strong></p>}<p>{t('Planned sets')}<strong>{review.planning?.adjustedSets ?? '—'}</strong></p>{!professional && <p>{t('Personal records')}<strong>{coverage.complete ? review.performance?.personalRecords?.length ?? '—' : '—'}</strong></p>}<p>{t('Answered check-ins')}<strong>{review.checkins?.answeredWorkouts ?? '—'}</strong></p></div>
        {review.performance.exerciseMetrics?.map(metric=><p key={metric.key} className="period-routine"><span>{t('Volume')} · {history.exerciseCatalog.get(metric.exerciseId)?.n || metric.exerciseId}</span><strong>{fmtNum(toDisplayMass(metric.volume,S.displayUnit||'kg'))} {S.displayUnit||'kg'}</strong></p>)}
        <div className="period-muscles"><h2>{t('Muscle distribution')}</h2><BodyMap load={review.muscles?.actualLoad || {}} body={S.body || 'male'} /><BodyMapLegend /><p className="period-muted">{t('Weighted sets estimate muscle participation; they are not literal sets.')}</p></div>
        <WeeklyPerformanceSummary performance={review.performance || { improvements: [], personalRecords: [] }} exerciseCatalog={history.exerciseCatalog} displayUnit={S.displayUnit || 'kg'} />
        {(Array.isArray(review.checkins?.reasons) ? review.checkins.reasons : []).map(item => <p className="period-routine" key={item.reason}><span>{t(CHECKIN_REASON_LABELS[item.reason] || 'Another reason')}</span><strong>{item.count}</strong></p>)}
        {!professional && review.progressionSuggestions?.map(item => <div key={item.blockId + item.exerciseId} className="period-routine"><span>{t('Progression')} · {history.exerciseCatalog.get(item.exerciseId)?.n || item.exerciseId}{item.suggestedLoad != null && <> · {fmtNum(toDisplayMass(item.currentLoad,S.displayUnit||'kg'))} → {fmtNum(toDisplayMass(item.suggestedLoad,S.displayUnit||'kg'))} {S.displayUnit||'kg'}</>}{item.repsMax != null && <> · {item.repsMin || 1}–{item.repsMax} {t('Repetitions')}</>}</span><Button onClick={() => { begin(cycle); setStep(2) }}>{t('Review and activate')}</Button></div>)}
        {(cycle.reviews || []).filter(item => !reviewBlock || item.blockId === reviewBlock).map((item,index) => <p className="period-muted" key={index}>{dateText(item.date)} · {t(['keep','progression','volume','duration'].includes(item.action) ? {keep:'Keep plan',progression:'Progression',volume:'Volume',duration:'Duration'}[item.action] : 'Other')} · {item.note}</p>)}
        <label className="period-fields">{t('Review decision')}<select value={reviewAction} onChange={event => setReviewAction(event.target.value)}>{['keep', 'progression', 'volume', 'duration', 'other'].map((action, i) => <option key={action} value={action}>{t(['Keep plan', 'Progression', 'Volume', 'Duration', 'Other'][i])}</option>)}</select><textarea aria-label={t('Review notes')} value={reviewNote} onChange={event => setReviewNote(event.target.value)} /></label><Button disabled={busy || !reviewNote.trim()} onClick={() => persist({ ...cycle, reviews: [...(cycle.reviews || []), { blockId: reviewBlock || undefined, versionId: cycle.versionId, action: reviewAction, note: reviewNote.trim(), date: new Date().toISOString(), author: scopeKey }] })}>{t('Save review')}</Button>
      </section>}
    </> : <>
      {!loading && !cycles.length && <section className="period-panel period-empty"><Icon name="calendar" /><h2>{t('Build your next training cycle')}</h2><p>{t('Choose a starting structure and adjust each block.')}</p><div className="period-actions">{[8, 12, 0].map(template => <Button key={template} onClick={() => begin(newCycle(template))}>{template ? `${template} ${t('weeks')}` : t('Custom cycle')}</Button>)}</div></section>}
      <div className="period-blocks">{cycles.map(item => { const progress = getCycleProgress(item); return <button className="period-panel period-cycle-card" key={item.id} onClick={() => { setSelected(item.id); setReviewBlock(null) }}><div><strong>{item.name || t('New cycle')}</strong><span>{t(progress.state === 'ended' ? 'Cycle period ended' : progress.state)}</span></div><p>{item.goal}</p><small>{dateText(item.startDate)} · {progress.totalWeeks} {t('weeks')} · {item.blocks.length} {t('blocks')}</small><progress max="100" value={progress.temporalPercent || 0} /></button> })}</div>
      {!professional && completed.length > 1 && <section className="period-panel"><h2>{t('Compare completed cycles')}</h2><p className="period-muted">{t('Absolute totals and weekly averages use the same available history.')}</p><div className="period-comparison-select">{compared.map((item, index) => <label key={index}>{t(index === 0 ? 'First cycle' : 'Second cycle')}<select value={item.id} onChange={event => setComparisonIds(current => { const next = [current[0] || compared[0].id, current[1] || compared[1].id]; next[index] = event.target.value; return next })}>{completed.filter(option => option.id !== compared[1 - index]?.id).map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</select></label>)}</div><div className="period-comparison-table" role="table" aria-label={t('Compare completed cycles')}><div role="row"><span role="columnheader">{t('Metric')}</span>{compared.map(item => <strong key={item.id} role="columnheader">{item.name}</strong>)}</div>{[['Workouts', 'workouts'], ['Workouts per week', 'workoutsWeek'], ['Sets per week', 'setsWeek'], ['Known average duration', 'duration'], ['Adjusted execution', 'execution']].map(([label, key]) => <div role="row" key={key}><span role="rowheader">{t(label)}</span>{compared.map(item => <span key={item.id} role="cell">{comparisonValue(item, key)}</span>)}</div>)}</div><h3>{t('Muscle distribution')} / {t('week')}</h3><div className="period-week">{compared.map((item,index)=><div key={item.id}><strong>{item.name}</strong><BodyMap body={S.body||'male'} load={comparisonLoads[index]} thresholds={comparisonThresholds} decorative /></div>)}</div>{comparableExercises.map(metric=><div className="period-comparison" key={metric.key}><span>{history.exerciseCatalog.get(metric.exerciseId)?.n||metric.exerciseId}</span>{comparisonDetails.map((result,index)=><strong key={index}>{fmtNum(toDisplayMass(result.performance.exerciseMetrics.find(other=>other.key===metric.key).load,S.displayUnit||'kg'))} {S.displayUnit||'kg'}</strong>)}</div>)}{!coverage.complete && <p className="period-notice">{t('Partial history. Missing data is not zero.')}</p>}</section>}
    </>}
    {confirmation && <section className="period-panel period-confirm" role="alertdialog" aria-label={t('Confirm cycle change')}><h2>{t('Confirm cycle change')}</h2><p>{t(confirmation.status)}</p><Timeline rows={buildCycleTimeline(confirmation.value)} /><p>{t('Existing active cycles will not be replaced silently.')}</p><div className="period-actions"><Button disabled={busy} onClick={() => persist(confirmation.value)}>{t('Confirm')}</Button><Button disabled={busy} onClick={() => setConfirmation(null)}>{t('Cancel')}</Button></div></section>}
  </div>
}

function Timeline({ rows }) {
  return <ol className="period-timeline">{rows.map((row, index) => <li key={row.id}><span>{index + 1}</span><div><strong>{blockName(row)}</strong><small>{dateText(row.start)} – {dateText(row.lastDate || row.end)}</small></div><b>{row.weeks} {t('weeks')}</b></li>)}</ol>
}
