import { createProfessionalEditorContext } from '../lib/professional-editor-context.js'
import { thresholdsOf } from '../lib/training-comparison.js'
import { toDisplayMass } from '../lib/mass.js'
import { fmtNum } from '../lib/format.js'
import { calendarDate } from '../lib/weekly-progress-calendar.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { Button, SearchField } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import BodyMap from '../components/BodyMap.jsx'
import { useStore } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import { useTrainingCycles } from '../lib/use-training-cycles.js'
import { useWeeklyHistory } from '../lib/use-weekly-history.js'
import { useTrainingCheckins } from '../lib/training-checkin-state.js'
import { completedWeeklyHistory, weeklyWorkoutMetrics } from '../lib/weekly-progress-core.js'
import { weeklyExerciseCatalog } from '../lib/exercises.js'
import { normalizeTrainingCycle, validateTrainingCycle, buildCycleTimeline, getEffectiveCycleState, isCycleBlockStarted, buildCycleReview, buildBlockReview, copyCyclePlan } from '../lib/training-periodization.js'
import {useUI} from '../store/useUI.js'
import {confirmSheet} from '../sheets.jsx'
import { useFormDraft } from '../components/useFormDraft.js'
import { parseCycleLocation,cycleSearch } from '../lib/training-cycle-navigation.js'
import CycleEditor,{newCycle} from '../components/training/periodization/CycleEditor.jsx'
import CycleBlockEditor from '../components/training/periodization/CycleBlockEditor.jsx'
import CycleDetail from '../components/training/periodization/CycleDetail.jsx'
import CycleReview from '../components/training/periodization/CycleReview.jsx'
import CycleList from '../components/training/periodization/CycleList.jsx'
import Timeline from '../components/training/periodization/CycleTimeline.jsx'
import '../training-periodization.css'
const clone=value=>structuredClone(value)
const uid=()=>crypto.randomUUID()
const today=zone=>calendarDate(new Date(),zone)


const PROFESSIONAL_HISTORY = { workouts: [], availability: { historyComplete: false }, exerciseCatalog: weeklyExerciseCatalog() }
const EMPTY_CHECKINS = { records: {} }
export default function TrainingPeriodization(props) {
  return props.professional ? <PeriodizationView {...props} history={PROFESSIONAL_HISTORY} checkins={EMPTY_CHECKINS} /> : <PersonalPeriodization {...props} />
}
function PersonalPeriodization(props) {
  const history = useWeeklyHistory(navigator.onLine), checkins = useTrainingCheckins()
  return <PeriodizationView {...props} history={history} checkins={checkins} />
}
function PeriodizationView({ professional = false, plans = [], templates = [], authorizedWorkouts = PROFESSIONAL_HISTORY.workouts, history, checkins, onChoosePlan = undefined }) {
  const params = useParams()
  const [search,setSearch] = useSearchParams()
  const route = parseCycleLocation(search), routeRef = useRef(route)
  routeRef.current = route
  const go = patch => {
    const next = {...routeRef.current,...patch}; routeRef.current=next
    setSearch(previous => { const result=new URLSearchParams(previous); ['cycle','view','step','block','routine','status','q'].forEach(key=>result.delete(key)); new URLSearchParams(cycleSearch(next)).forEach((value,key)=>result.set(key,value)); return result })
  }
  const setSelected = cycleId => go({cycleId,view:cycleId?'detail':'list',blockId:null,routineId:null})
  const step = ['info','blocks','plans','review'].indexOf(route.step)
  const setStep = index => go({view:'edit',step:['info','blocks','plans','review'][index]||'info',blockId:null,routineId:null})
  const selected = route.cycleId
  const reviewBlock = route.blockId
  const setReviewBlock = blockId => go({view:'review',blockId,routineId:null})
  const repository = useTrainingCycles({ studentId: professional ? params.studentId : undefined, professional })
  const { cycles: storedCycles = [], loading, online, error, save, archive, deleteDraft, refresh, scopeKey } = repository
  const cycles = professional && !params.studentId ? storedCycles.filter(item => item.status === 'draft') : storedCycles
  const personalState = useStore(state => state.S)
  const S = useMemo(()=>professional?createProfessionalEditorContext({displayPreferences:{displayUnit:personalState.displayUnit}}):personalState,[professional,personalState])
  const {draft:editor,setDraft:setEditor,clearDraft,dirty} = useFormDraft({draftKey:`cycle:${professional}:${params.studentId||''}`,initialValue:null})
  const [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [confirmation, setConfirmation] = useState(null)
  const [reviewNote, setReviewNote] = useState(''), [reviewAction, setReviewAction] = useState('keep')
  const [editorScope, setEditorScope] = useState(scopeKey)
  const [undoArchive,setUndoArchive]=useState(null)
  useEffect(()=>setUndoArchive(null),[scopeKey])
  const [comparisonIds, setComparisonIds] = useState(['', ''])
  const cycle = cycles.find(item => item.id === selected)
  const draft = editorScope === scopeKey && ['edit','block'].includes(route.view) && (selected === 'new' || editor?.id === selected) ? editor : null
  useEffect(() => {
    if (loading || editor || !['edit','block'].includes(route.view)) return
    const source = selected === 'new' ? newCycle(8) : cycle
    if (source) { setEditor(clone(source)); setEditorScope(scopeKey) }
  }, [loading,editor,route.view,selected,cycle,scopeKey,setEditor])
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
    if (block.id !== id || !editable(block)) return block
    const next = { ...block, ...values }
    if (values.weeks && next.progression?.mode === 'volume') next.progression = { ...next.progression, weeklySets: Array.from({ length: values.weeks }, (_, i) => next.progression.weeklySets?.[i] || 3) }
    return next
  }) }))
  const begin = value => { if (dirty && editor?.id !== value.id) { setMessage(t('Continue your unsaved cycle before editing another.')); return } setEditor(clone(value)); setEditorScope(scopeKey); go({cycleId:cycles.some(item=>item.id===value.id)?value.id:'new',view:'edit',step:'info',blockId:null,routineId:null}); setMessage(''); setConfirmation(null) }
  function duplicateCycle(source, clearPlans = false) {
    begin(normalizeTrainingCycle({ id: uid(), name: source.name, goal: source.goal, description: source.description, startDate: today(), timeZone: source.timeZone, status: 'draft', localOnly:true, revision: 0, blocks: source.blocks.map(block => ({ id: uid(), name: block.name, type: block.type, weeks: block.weeks, description: block.description, progression: clone(block.progression || { mode: 'manual' }), goals: clone(block.goals || ''), notes: block.notes || '', plan: clearPlans ? { routines: [], week: {} } : copyCyclePlan(block.plan,{retainReferences:professional&&Boolean(params.studentId)}) })), pauses: [], reviews: [] }))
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
      if (close) { setEditor(null); clearDraft(); setSelected(result.id) } else { setEditor(result); clearDraft() }
      setConfirmation(null)
    } catch { setMessage(t('Unable to save cycle')) }
    finally { setBusy(false) }
  }
  function openRoutine(blockId,routineId) { go({view:'block',blockId,routineId}) }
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
  const header = { title: professional ? (params.studentId ? 'Ciclos do aluno' : 'Modelos de ciclo') : t('Training cycles'), subtitle: professional ? (params.studentId ? 'Ciclo aplicado a este aluno. A ativação depende da seleção pelo aluno.' : 'Estruturas reutilizáveis. Só viram ciclo de um aluno quando você as usa na página dele.') : t('Plan blocks. Review real training.'), backTo: professional ? (params.studentId ? `/professional/students/${params.studentId}` : '/professional') : draft ? undefined : '/plan', action: !draft && <Button onClick={() => begin(newCycle(8))}>{t('New cycle')}</Button> }
  const content = <div className="periodization-view fpp-ui-view">
    {!professional && <AppHeader {...header} />}
    {professional&&onChoosePlan&&<Button onClick={onChoosePlan}>Escolher modelo de treino</Button>}
    {(error || message) && <p className="period-notice" role="alert">{message || t(error?.code==='40001'?'Cycle changed. Reload before trying again.':'Unable to save cycle')}<Button onClick={refresh}>{t('Reload')}</Button></p>}
    {undoArchive&&<div role="status">{t('Cycle archived')}<Button onAction={async()=>{await archive(undoArchive,false);setUndoArchive(null)}}>{t('Undo')}</Button></div>}
    {!online && <p className="period-notice">{t('Offline changes are saved as drafts.')}</p>}
    {professional && params.studentId && <p className="period-notice">{t('Activation requires the student to select this cycle. Private training history is not shown here.')}</p>}
    {professional && !params.studentId && <p className="period-notice">Estes são modelos de ciclo: ficam em rascunho e não são aplicados a nenhum aluno. Para aplicar, abra Ciclos do aluno na página do aluno e use um modelo.</p>}
    {professional && params.studentId && !draft && templates.length > 0 && <section className="period-panel period-fields"><label>Usar modelo de ciclo<select value="" onChange={event => { const template = templates.find(item => item.id === event.target.value); if (template) duplicateCycle(template, true) }}><option value="">{t('Select template')}</option>{templates.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}</select></label><p className="period-muted">{t('Choose the authorized student plan again for every block.')}</p></section>}
    {loading && <p role="status">{t('Loading')}</p>}
    {route.invalid && <p role="alert">{t('Invalid cycle link')}</p>}
    {!loading && selected && selected!=='new' && !cycle && <p role="alert">{t('Cycle unavailable')}</p>}
    {editor && !draft && <section className="period-notice"><p>{t('Unsaved cycle')}</p><Button onClick={()=>go({cycleId:cycles.some(item=>item.id===editor.id)?editor.id:'new',view:'edit'})}>{t('Continue')}</Button><Button onClick={()=>{setEditor(null);clearDraft()}}>{t('Discard')}</Button></section>}
    {cycle && !draft && route.view!=='review' && canReview && <Button onClick={()=>setReviewBlock(null)}>{t('Review')}</Button>}
    {route.view==='review' && <Button onClick={()=>go({view:'detail',blockId:null})}>{t('Back')}</Button>}
    {draft && <Button onClick={()=>go({cycleId:null,view:'list',blockId:null,routineId:null})}>{t('All cycles')}</Button>}
    {draft ? <>
      {route.view==='block'?<CycleBlockEditor row={timeline.find(row=>row.id===route.blockId)} S={S} professional={professional} retainReferences={professional&&Boolean(params.studentId)} sources={sources} updateBlock={updateBlock} editable={editable} busy={busy} openRoutine={openRoutine} routineId={route.routineId} onBack={()=>route.routineId?go({routineId:null}):go({view:'edit',step:'plans',blockId:null})}/>:<CycleEditor draft={draft} step={step} setStep={setStep} originalCycle={originalCycle} timeline={timeline} editable={editable} update={update} updateBlock={updateBlock} moveBlock={moveBlock} busy={busy} professional={professional} scopeKey={scopeKey} online={online} studentId={params.studentId} cycle={cycle} requestStatus={requestStatus} persist={persist} openBlock={id=>go({view:"block",blockId:id,routineId:null})}/>}
    </> : cycle ? <>
      {route.view==='review'?<CycleReview review={review} reviewBlock={reviewBlock} setReviewBlock={setReviewBlock} timeline={timeline} coverage={coverage} professional={professional} history={history} S={S} begin={begin} cycle={cycle} setStep={setStep} reviewAction={reviewAction} setReviewAction={setReviewAction} reviewNote={reviewNote} setReviewNote={setReviewNote} busy={busy} persist={persist} scopeKey={scopeKey}/>:<CycleDetail canManageDraft={cycle.authorId===scopeKey||cycle.localOnly===true} onArchive={async()=>{const result=await archive(cycle,!cycle.archivedAt);if(result.archivedAt)setUndoArchive({...cycle,archivedAt:result.archivedAt,actorStateRevision:result.actorStateRevision});useUI.getState().toast(t(result.archivedAt?'Cycle archived':'Cycle restored'))}} onDelete={()=>confirmSheet({title:t('Delete cycle draft?'),message:cycle.name,confirmText:t('Delete'),danger:true,onConfirm:async()=>{await deleteDraft(cycle);setSelected(null);return true}})} cycle={cycle} effectiveState={effectiveState} timeline={timeline} professional={professional} begin={begin} setStep={setStep} duplicateCycle={duplicateCycle} online={online} scopeKey={scopeKey} busy={busy} requestStatus={requestStatus} setConfirmation={setConfirmation} setSelected={setSelected}/>}
    </> : <>
      {!loading && !cycles.length && <section className="period-panel period-empty"><Icon name="calendar" /><h2>{t('Build your next training cycle')}</h2><p>{t('Choose a starting structure and adjust each block.')}</p><div className="period-actions">{[8, 12, 0].map(template => <Button key={template} onClick={() => begin(newCycle(template))}>{template ? `${template} ${t('weeks')}` : t('Custom cycle')}</Button>)}</div></section>}
      <div className="period-fields"><SearchField aria-label={t('Search cycles')} placeholder={t('Search cycles')} value={route.q} onChange={event=>go({q:event.target.value})} onClear={()=>go({q:''})}/><label>{t('Status')}<select value={route.status} onChange={event=>go({status:event.target.value})}>{['','current','scheduled','draft','previous','archived'].map(value=><option key={value} value={value}>{t(value||'All')}</option>)}</select></label></div>
      <CycleList cycles={cycles} onSelect={setSelected} status={route.status} q={route.q}/>

      {!professional && completed.length > 1 && <section className="period-panel"><h2>{t('Compare completed cycles')}</h2><p className="period-muted">{t('Absolute totals and weekly averages use the same available history.')}</p><div className="period-comparison-select">{compared.map((item, index) => <label key={index}>{t(index === 0 ? 'First cycle' : 'Second cycle')}<select value={item.id} onChange={event => setComparisonIds(current => { const next = [current[0] || compared[0].id, current[1] || compared[1].id]; next[index] = event.target.value; return next })}>{completed.filter(option => option.id !== compared[1 - index]?.id).map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</select></label>)}</div><div className="period-comparison-table" role="table" aria-label={t('Compare completed cycles')}><div role="row"><span role="columnheader">{t('Metric')}</span>{compared.map(item => <strong key={item.id} role="columnheader">{item.name}</strong>)}</div>{[['Workouts', 'workouts'], ['Workouts per week', 'workoutsWeek'], ['Sets per week', 'setsWeek'], ['Known average duration', 'duration'], ['Adjusted execution', 'execution']].map(([label, key]) => <div role="row" key={key}><span role="rowheader">{t(label)}</span>{compared.map(item => <span key={item.id} role="cell">{comparisonValue(item, key)}</span>)}</div>)}</div><h3>{t('Muscle distribution')} / {t('week')}</h3><div className="period-week">{compared.map((item,index)=><div key={item.id}><strong>{item.name}</strong><BodyMap body={S.body||'male'} load={comparisonLoads[index]} thresholds={comparisonThresholds} decorative /></div>)}</div>{comparableExercises.map(metric=><div className="period-comparison" key={metric.key}><span>{history.exerciseCatalog.get(metric.exerciseId)?.n||metric.exerciseId}</span>{comparisonDetails.map((result,index)=><strong key={index}>{fmtNum(toDisplayMass(result.performance.exerciseMetrics.find(other=>other.key===metric.key).load,S.displayUnit||'kg'))} {S.displayUnit||'kg'}</strong>)}</div>)}{!coverage.complete && <p className="period-notice">{t('Partial history. Missing data is not zero.')}</p>}</section>}
    </>}
    {confirmation && <section className="period-panel period-confirm" role="alertdialog" aria-label={t('Confirm cycle change')}><h2>{t('Confirm cycle change')}</h2><p>{t(confirmation.status)}</p><Timeline rows={buildCycleTimeline(confirmation.value)} /><p>{t('Existing active cycles will not be replaced silently.')}</p><div className="period-actions"><Button disabled={busy} onClick={() => persist(confirmation.value)}>{t('Confirm')}</Button><Button disabled={busy} onClick={() => setConfirmation(null)}>{t('Cancel')}</Button></div></section>}
  </div>
  return professional ? <ManagementLayout {...header} className="professional-cycles-page">{content}</ManagementLayout> : content
}
