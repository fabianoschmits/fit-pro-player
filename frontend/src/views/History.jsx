import { useEffect, useRef } from 'react'
import { useUI } from '../store/useUI.js'
import { useStore } from '../store/useStore.js'
import { t, dateLocale } from '../lib/i18n.js'
import { WorkoutRow, workoutDetailSheet } from '../sheets.jsx'
import AppHeader from '../components/AppHeader.jsx'
import Icon from '../components/Icon.jsx'
import { Link, useSearchParams, useLocation } from 'react-router-dom'

export default function History() {
  const S = useStore(s => s.S)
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
  const groups = [...S.workouts].reverse().reduce((result, workout) => {
    const key = String(workout.d || '').slice(0, 7) || 'unknown'
    if (!result.has(key)) result.set(key, [])
    result.get(key).push(workout)
    return result
  }, new Map())
  return <div className="history-view page-scenery fpp-ui-view fpp-screen-history">
    <AppHeader title={t('History')} subtitle={t('{0} workouts', S.workouts.length)} backTo={location.state?.historyBackTo?.startsWith('/progress') ? location.state.historyBackTo : '/progress'} className="history-titlebar" />
    <Link className="btn btn-ghost" to="/progress/weekly" state={{ weeklyBackTo: '/progress/history' }}>{t('View weekly summary')}</Link>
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
