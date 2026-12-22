import { useEffect, useRef, useState } from 'react'
import { t } from '../../lib/i18n.js'
import { weeklyPlanToWorkspace } from '../../lib/training-workspace.js'
import { professionalDayLabel } from '../ProfessionalPrescription.jsx'
import { Button, SearchField } from '../ui.jsx'
import Icon from '../Icon.jsx'
import './professional-plan-flow.css'
export default function ProfessionalProgramSourcePicker({ mode='model',repo,studentDetail=undefined,onChoose,onCancel }) {
 const [search,setSearch]=useState(''),[offset,setOffset]=useState(0),[page,setPage]=useState({items:[],hasMore:false}),[busy,setBusy]=useState(false),[error,setError]=useState(false),[retry,setRetry]=useState(0)
 const generation=useRef(0),pending=useRef(false)
 const heading=useRef(null)
 useEffect(()=>{heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView?.({block:'start'})},[])
 const changeSearch=value=>{setBusy(true);setPage({items:[],hasMore:false});setSearch(value);setOffset(0)}
 useEffect(()=>{const id=++generation.current;setBusy(true);setError(false)
  const read=async()=>{try{let result
   if(mode==='previous'){const all=(studentDetail?.assignments||[]).filter(item=>item.version_id&&String(item.program_title||'').toLocaleLowerCase().includes(search.toLocaleLowerCase()));result={items:all.slice(offset,offset+20),hasMore:offset+20<all.length}}
   else result=mode==='students'?await repo.studentPage({search,status:'active',offset,limit:20}):await repo.programPage({search,archived:false,offset,limit:20})
   if(generation.current===id)setPage(old=>({...result,items:offset?[...old.items,...result.items]:result.items}))
  }catch{if(generation.current===id)setError(true)}finally{if(generation.current===id)setBusy(false)}};void read();return()=>{generation.current=id+1}
 },[repo,mode,search,offset,studentDetail,retry])
 const choose=async item=>{if(pending.current)return;pending.current=true;setBusy(true);setError(false);const id=generation.current
  try{if(mode==='students'){onChoose(item);return}
   const version=mode==='previous'?await repo.version(item.version_id):(await repo.versions(item.id)).find(v=>v.published_at)
   if(!version?.weekly_plan)throw new Error('source-unavailable')
   if(generation.current===id)await onChoose({workspace:weeklyPlanToWorkspace(version.weekly_plan,version.workout_titles),title:item.title||item.program_title,version})
  }catch{if(generation.current===id)setError(true)}finally{pending.current=false;if(generation.current===id)setBusy(false)}}
 return <section className="professional-source-picker"><header className="professional-source-heading"><h2 ref={heading} tabIndex={-1}>{t(mode==='students'?'Choose student':mode==='previous'?'Copy previous plan':'Choose template')}</h2><Button variant="ghost" onClick={onCancel}>{t('Cancel')}</Button></header>
  <SearchField aria-label={t('Search')} placeholder={t('Search')} value={search} onChange={e=>changeSearch(e.target.value)} onClear={()=>changeSearch('')}/>
  {mode!=='students'&&<p className="professional-source-copy-note">{t('A copy is used. The source stays unchanged.')}</p>}
  {error&&<p role="alert">{t('Could not load data.')}<Button onClick={()=>setRetry(n=>n+1)}>{t('Try again')}</Button></p>}
  <div className="fpp-choice-list" aria-busy={busy}>{page.items.map(item=><Button key={item.id||item.studentUserId} className="fpp-choice-row" disabled={busy} onAction={()=>choose(item)}><span className="professional-source-row-copy"><strong>{item.displayName||item.title||item.program_title}</strong><span className="professional-source-row-meta">{item.version_number&&<span>v{item.version_number}</span>}{item.workoutCount!=null&&<span>{t(item.workoutCount===1?'{0} workout':'{0} workouts',item.workoutCount)}</span>}</span>{item.weeklyPlan&&<small>{Object.keys(item.weeklyPlan).map(professionalDayLabel).join(' · ')}</small>}</span><Icon name="chevronRight"/></Button>)}</div>
  {busy&&<p className="professional-source-status" role="status">{t('Loading…')}</p>}{!busy&&!error&&!page.items.length&&<div className="professional-source-empty"><Icon name={search?'magnifier':'clipboard'}/><p>{t(search?'No match':'No data yet')}</p>{search&&<Button variant="tinted" onClick={()=>changeSearch('')}>{t('Clear filters')}</Button>}</div>}
  {page.hasMore&&<Button className="professional-source-more" disabled={busy} onClick={()=>setOffset(offset+20)}>{t('Load more')}</Button>}
 </section>
}
