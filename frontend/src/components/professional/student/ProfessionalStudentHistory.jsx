import { useEffect, useRef, useState } from 'react'
import { useSearchParams, useLocation } from 'react-router-dom'
import { professionalExecutionHasRecordedDuration } from '../../../lib/professional-execution-display.js'
import { t } from '../../../lib/i18n.js'
import { professionalDate } from '../../../lib/professional-ux.js'
import { normalizeProfessionalExecution } from '../../../lib/professional-student-view-model.js'
import { weeklyExerciseCatalog, exerciseName } from '../../../lib/exercises.js'
import { addCalendarDays, calendarTimestamp } from '../../../lib/weekly-progress-calendar.js'
import { ProfessionalSessionDetail, professionalDayLabel } from '../../ProfessionalPrescription.jsx'
import { Button, SearchField } from '../../ui.jsx'
const catalog=weeklyExerciseCatalog([])
export default function ProfessionalStudentHistory({ repo, studentId, detail, insights }) {
 const location=useLocation()
 const [params,setParams]=useSearchParams(),[result,setResult]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[retry,setRetry]=useState(0)
 const generation=useRef(0),pending=useRef(false),request=params.get('execution')
 const search=params.get('historySearch')||'',status=['completed','abandoned','in_progress'].includes(params.get('historyStatus'))?params.get('historyStatus'):'all'
 const from=params.get('from')||'',to=params.get('to')||'',offset=Math.max(0,Number(params.get('historyOffset'))||0)
 const invalidRange=Boolean(from&&to&&from>to)
 const filters=[status!=='all',Boolean(from),Boolean(to)].filter(Boolean).length
 const [filtersOpen,setFiltersOpen]=useState(Boolean(filters))
 const clearFilters=()=>setParams(old=>{
  const next=new URLSearchParams(old)
  for (const key of ['historySearch','historyStatus','from','to','execution','historyOffset']) next.delete(key)
  return next
 },{replace:true,state:location.state})
 const zone=insights?.data?.items?.[0]?.timeZone||Intl.DateTimeFormat().resolvedOptions().timeZone
 const filterKey=JSON.stringify([studentId,detail.relationshipActive,search,status,from,to,zone])
 const visible=result?.key===filterKey?result:null
 useEffect(()=>{const id=++generation.current;pending.current=true;setBusy(true);setError('')
  const read=async()=>{try{
   const valid=date=>!date||/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))
   if(!valid(from)||!valid(to)||from&&to&&from>to)throw new Error('date-range')
   const page=await repo.executionPage({studentId,search,status,from:from?new Date(calendarTimestamp(from,zone)).toISOString():null,to:to?new Date(calendarTimestamp(addCalendarDays(to,1),zone)).toISOString():null,offset,limit:20,historical:!detail.relationshipActive})
   if(id===generation.current)setResult(old=>({...page,nextOffset:offset+page.items.length,key:filterKey,items:[...new Map([...(offset&&old?.key===filterKey?old.items:[]),...page.items].map(item=>[item.id,item])).values()]}))
  }catch{if(id===generation.current)setError(t('Could not load workout history.'))}finally{if(id===generation.current){pending.current=false;setBusy(false)}}};void read();return()=>{generation.current=id+1}
 },[repo,studentId,detail.relationshipActive,search,status,from,to,zone,offset,retry,filterKey])
 const change=(key,value)=>setParams(old=>{const next=new URLSearchParams(old);value?next.set(key,value):next.delete(key);if(key!=='historyOffset'){next.delete('historyOffset');next.delete('execution')}return next},{replace:true,state:location.state})
 const rows=visible?.items||[]
 const linked=detail.relationshipActive&&(detail.executions||[]).find(raw=>raw.id===request||raw.payload?.workoutId===request)
 const displayed=linked&&!rows.some(item=>item.id===linked.id)?[linked,...rows]:rows
 const shared=insights?.data?.items?.[0]?.sharedCheckins||{}
 const open=(item,isOpen)=>setParams(old=>{const next=new URLSearchParams(old);if(isOpen)next.set('execution',item.id);else if(next.get('execution')===item.id)next.delete('execution');return next},{replace:true,state:location.state})
 return <section className="professional-execution-history coach-card"><h2>{t('Histórico de treinos')}</h2>
  <div className="student-history-toolbar"><SearchField aria-label={t('Search workout or routine')} placeholder={t('Search')} value={search} onChange={e=>change('historySearch',e.target.value)} onClear={()=>change('historySearch','')}/>
   <Button variant="tinted" aria-expanded={filtersOpen} aria-controls="student-history-filters" onClick={()=>setFiltersOpen(value=>!value)}>{t('Filters')}{filters ? ' ('+filters+')' : ''}</Button>
  </div>
  <div className="professional-history-filters" id="student-history-filters" hidden={!filtersOpen}>
   <label>{t('Status')}<select value={status} onChange={e=>change('historyStatus',e.target.value)}>{[['all','All'],['completed','Completed'],['in_progress','In progress'],['abandoned','Interrupted']].map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}</select></label>
   <label>{t('From')}<input type="date" max={to||undefined} value={from} onChange={e=>change('from',e.target.value)}/></label><label>{t('To')}<input type="date" min={from||undefined} value={to} onChange={e=>change('to',e.target.value)}/></label></div>
  {(filters>0 || search) && <Button variant="ghost" onClick={clearFilters}>{t('Clear filters')}</Button>}
  {invalidRange?<p role="alert">{t('The start date cannot be after the end date.')}</p>:error&&<p role="alert">{error}<Button onClick={()=>setRetry(n=>n+1)}>{t('Try again')}</Button></p>}
  {busy&&<p role="status">{t('Loading…')}</p>}{!busy&&!error&&!displayed.length&&<p className="fpp-empty-inline">{t(filters || search ? 'No match' : 'No shared activity recorded')}</p>}
  {request&&!busy&&!displayed.some(item=>item.id===request||item.payload?.workoutId===request)&&<p role="status">{t('Workout not found in the loaded authorized history.')}</p>}
  {displayed.map(raw=>{const item=normalizeProfessionalExecution(raw),isOpen=request===raw.id||request===item.workoutId,sets=item.entries.reduce((n,entry)=>n+(Array.isArray(entry.sets)?entry.sets.filter(s=>s.done===true&&!s.warmup).length:0),0)
   const checkin=Array.isArray(shared)?shared.find(c=>c.workoutId===item.workoutId):shared[item.workoutId]
   return <details key={raw.id} open={isOpen} className="professional-execution-card" onToggle={e=>{if(e.currentTarget.open!==isOpen)open(raw,e.currentTarget.open)}}>
    <summary><time>{professionalDate(item.startedAt,true)}</time><strong>{item.name||professionalDayLabel(raw.dayKey||raw.day_key)}</strong><span>{t(item.status==='completed'?'Completed':item.status==='abandoned'?'Interrupted':'In progress')} · {item.durationMs!=null?Math.round(item.durationMs/60000)+' min'+(professionalExecutionHasRecordedDuration(raw)?'':' · '+t('Estimate')):t('Not recorded')} · {t('Sets')} {sets}</span><span>{item.entries.map(entry=>exerciseName(catalog.get(entry.id)||{id:entry.id,n:t('Unknown exercise')})).join(' · ')}</span></summary>
    {isOpen&&<ProfessionalSessionDetail execution={item.raw} sharedCheckin={checkin} avatarSex={detail.profile?.sex}/>}
   </details>})}
  {visible?.hasMore&&<Button disabled={busy} onClick={()=>{if(!pending.current)change('historyOffset',String(visible.nextOffset))}}>{t('Load more')}</Button>}
 </section>
}
