import { useEffect, useRef } from 'react'
import { useUI } from '../store/useUI.js'
import { useStore } from '../store/useStore.js'
import { t, dateLocale } from '../lib/i18n.js'
import { WorkoutRow, workoutDetailSheet } from '../sheets.jsx'
import AppHeader from '../components/AppHeader.jsx'
import Icon from '../components/Icon.jsx'
import { routineName } from '../lib/starter.js'
import { SearchField, TextField } from '../components/ui.jsx'
import { Link, useSearchParams, useLocation } from 'react-router-dom'
import { isCalendarDate } from '../lib/weekly-progress-calendar.js'

export default function History() {
  const S = useStore(s => s.S)
  const accountHistory = useStore(s => s.accountHistory)
  const sheets = useUI(state => state.sheets)
  const [params,setParams] = useSearchParams()
  const location = useLocation()
  const requested = params.get('workout')
  const opened = useRef(null)
  const selected = S.workouts.find(workout=>workout.id===requested)
  const clearSelection = () => setParams(previous=>{const next=new URLSearchParams(previous);next.delete('workout');return next},{replace:true,state:location.state})
  useEffect(()=>{
    if (!selected || opened.current?.workoutId === selected.id) return
    if (opened.current) void useUI.getState().closeSheet(opened.current.id)
    const handle=workoutDetailSheet(selected)
    if (handle) opened.current={id:handle.id,workoutId:selected.id}
  },[selected])
  useEffect(()=>{
    if (opened.current && !useUI.getState().sheets.some(sheet=>sheet.id===opened.current.id)) {
      opened.current=null
      if(requested) setParams(previous=>{const next=new URLSearchParams(previous);next.delete('workout');return next},{replace:true,state:location.state})
    }
  },[sheets,requested,setParams,location.state])
  const query=params.get('q') || '', routine=params.get('routine') || '', from=params.get('from') || '', to=params.get('to') || ''
  const invalidDates = Boolean((from && !isCalendarDate(from)) || (to && !isCalendarDate(to)) || (from && to && from > to))
  const hasFilters = Boolean(query || routine || from || to)
  const clearFilters = () => setParams(previous => { const next = new URLSearchParams(previous); for (const key of ['q','routine','from','to']) next.delete(key); return next }, { replace: true, state: location.state })
  const changeFilter=(key,value)=>setParams(previous=>{const next=new URLSearchParams(previous);value?next.set(key,value):next.delete(key);return next},{replace:true,state:location.state})
  const routines = new Map((S.routines || []).map(item=>[item.id,item]))
  const filtered=S.workouts.filter(workout=>{
    const day=String(workout.d || '').slice(0,10)
    const label=routines.has(workout.routineId)?routineName(routines.get(workout.routineId)):''
    return (!routine || workout.routineId===routine) && (invalidDates || ((!from || day>=from) && (!to || day<=to))) && (!query.trim() || `${workout.name || ''} ${label}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  })
  const groups = [...filtered].reverse().reduce((result, workout) => {
    const key = String(workout.d || '').slice(0, 7) || 'unknown'
    if (!result.has(key)) result.set(key, [])
    result.get(key).push(workout)
    return result
  }, new Map())
  return <div className="history-view page-scenery fpp-ui-view fpp-screen-history">
    <AppHeader title={t('History')} subtitle={t('{0} workouts', S.workouts.length)} backTo={location.state?.historyBackTo?.startsWith('/progress') ? location.state.historyBackTo : '/progress'} className="history-titlebar" />
    <Link className="btn btn-ghost" to="/progress/weekly" state={{ weeklyBackTo: '/progress/history' }}>{t('View weekly summary')}</Link>
    {accountHistory?.accountId && accountHistory.complete === false && <p role="status">{t('Only loaded workouts are shown. History is incomplete.')}</p>}
    {(S.workouts.length>0 || hasFilters)&&<div className="fpp-filter-stack">
      <SearchField aria-label={t('Buscar no histórico')} placeholder={t('Buscar no histórico')} value={query} onChange={event=>changeFilter('q',event.target.value)} onClear={()=>changeFilter('q','')}/>
      <label className="fpp-form-field"><span>{t('Routine')}</span><select value={routine} onChange={event=>changeFilter('routine',event.target.value)}><option value="">{t('Todos os treinos')}</option>{[...new Set(S.workouts.map(workout=>workout.routineId).filter(Boolean))].map(id=><option key={id} value={id}>{routines.has(id)?routineName(routines.get(id)):S.workouts.find(workout=>workout.routineId===id)?.name || t('Routine')}</option>)}</select></label>
      <label className="fpp-form-field"><span>{t('De')}</span><TextField type="date" aria-invalid={invalidDates || undefined} aria-describedby={invalidDates ? 'history-date-error' : undefined} value={from} max={isCalendarDate(to) ? to : undefined} onChange={event=>changeFilter('from',event.target.value)}/></label>
      <label className="fpp-form-field"><span>{t('Até')}</span><TextField type="date" aria-invalid={invalidDates || undefined} aria-describedby={invalidDates ? 'history-date-error' : undefined} value={to} min={isCalendarDate(from) ? from : undefined} onChange={event=>changeFilter('to',event.target.value)}/></label>
      {invalidDates && <p id="history-date-error" role="alert">{t('Enter a valid date range.')}</p>}
      {hasFilters && <button type="button" className="btn ghost" onClick={clearFilters}>{t('Clear filters')}</button>}
      {!invalidDates&&!filtered.length&&<p role="status" className="fpp-empty-inline">{t('Nenhum treino encontrado.')}</p>}
    </div>}
    {requested && !selected && <div role="status"><p>{t('Treino indisponível')}</p><button type="button" className="btn ghost" onClick={clearSelection}>{t('Close')}</button></div>}
    {S.workouts.length ? <div className="history-groups">{[...groups].map(([month, workouts]) => {
      const date = new Date(`${month}-01T12:00:00`)
      const label = Number.isNaN(date.getTime()) ? month : date.toLocaleDateString(dateLocale(), { month: 'long', year: 'numeric' })
      return <section className="history-month fpp-history-group" key={month} aria-label={label}>
        <div className="history-month-heading"><h2>{label}</h2><span>{workouts.length}</span></div>
        <div className="list history-list">{workouts.map(workout => <WorkoutRow key={workout.id} w={workout} onClick={() => setParams(previous=>{const next=new URLSearchParams(previous);next.set('workout',workout.id);return next},{state:location.state})} />)}</div>
      </section>
    })}</div>
      : <div className="empty"><div className="ico"><Icon name="history" /></div>{t('No workouts yet.')}</div>}
  </div>
}
