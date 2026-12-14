import {t} from '../lib/i18n.js'
import { appErrorMessage } from '../lib/app-errors.js'
import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import Link from '../components/ManagementLink.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { ManagementAvatar, ManagementStatus } from '../components/ManagementUI.jsx'
import { Button, SearchField } from '../components/ui.jsx'
export default function ProfessionalStudents() {
 const location=useLocation(),{user}=useAuth(), [params,setParams]=useSearchParams(),repo=useMemo(()=>createProfessionalWorkflowRepository({client:getBrowserSupabaseClient()}),[])
 const query=params.get('q')||'',status=['active','attention','without_program','inactive'].includes(params.get('status'))?params.get('status'):'active',offset=Math.max(0,Number(params.get('offset'))||0)
 const change=(key,value)=>setParams(previous=>{const next=new URLSearchParams(previous);value?next.set(key,value):next.delete(key);if(key!=='offset')next.delete('offset');return next},{replace:true})
 const setQuery=value=>change('q',value),setStatus=value=>change('status',value),setOffset=value=>change('offset',String(value||0))
 const [page,setPage]=useState({items:[],hasMore:false}),[error,setError]=useState(''),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0)
 const resultKey=`${user?.id}:${query}:${status}:${retry}`
 const [pageKey,setPageKey]=useState(null)
 const visiblePage=pageKey===resultKey?page:{items:[],hasMore:false}
 const requesting=useRef(false)
 const cache=useRef({key:null,pages:new Map()})
 useRelationshipRefresh(() => {cache.current={key:null,pages:new Map()};setRetry(value => value + 1)})
 useEffect(()=>{let alive=true;requesting.current=true;setLoading(true);setError('');const timer=setTimeout(()=>(async()=>{const key=`${user?.id}:${query}:${status}:${retry}`;if(cache.current.key!==key)cache.current={key,pages:new Map()};const pages=cache.current.pages;for(let start=0;start<=offset;start+=20){if(!alive)return null;if(!pages.has(start)){const next=await repo.studentPage({search:query,status,offset:start,limit:20});if(!alive)return null;pages.set(start,next)}if(!pages.get(start).hasMore)break}const loaded=[...pages.entries()].filter(([start])=>start<=offset).sort(([a],[b])=>a-b).map(([,page])=>page);return {...loaded.at(-1),items:[...new Map(loaded.flatMap(page=>page.items).map(item=>[item.studentUserId,item])).values()]}})().then(result=>{if(alive&&result){setPage(result);setPageKey(resultKey);setError('')}}).catch((failure)=>{if(alive)setError(appErrorMessage(failure, 'Não foi possível carregar os alunos.'))}).finally(()=>{if(alive){requesting.current=false;setLoading(false)};if(alive&&location.state?.studentsScroll)requestAnimationFrame(()=>window.scrollTo(0,location.state.studentsScroll))}),200);return()=>{alive=false;clearTimeout(timer)}},[repo,user?.id,query,status,offset,retry,resultKey,location.state?.studentsScroll])
 useEffect(()=>{const refresh=()=>setRetry(value=>value+1);window.addEventListener('professional-plan-selection-changed',refresh);return()=>window.removeEventListener('professional-plan-selection-changed',refresh)},[])
 return <ManagementLayout title="Meus alunos" backTo="/professional" action={<Link className="management-button" to="/professional/invites">{t("Convidar aluno")}</Link>}>
 <div className="fpp-filter-stack fpp-screen-student-filter"><SearchField onClear={() => { setQuery('') }} aria-label={t("Buscar aluno")} placeholder={t("Buscar aluno")} value={query} onChange={e=>{setQuery(e.target.value)}}/><div className="management-filter" role="group" aria-label="Filtrar alunos">{[['active','Ativos'],['attention','Atenção'],['without_program','Sem plano'],['inactive','Inativos']].map(([value,label])=><Button appearance="custom" intent="quick" key={value} aria-pressed={status===value} onClick={()=>{setStatus(value)}}>{label}</Button>)}</div></div>
 {error&&<p role="alert" className="fpp-inline-notice" data-tone="error">{error}<Button onClick={()=>setRetry(x=>x+1)}>{t("Try again")}</Button></p>}
 {visiblePage.items.map(student=><Link className="management-record lrow" key={student.studentUserId} state={{studentsBackTo:`/professional/students?${params}`,studentsScroll:window.scrollY}} to={`/professional/students/${student.studentUserId}`}><ManagementAvatar name={student.displayName} avatarRef={student.avatarRef} userId={student.studentUserId}/><div><strong>{student.displayName}</strong><p>{student.relationshipStatus==='revoked'?'Vínculo encerrado':student.currentProgram?.title || 'Sem plano'}</p>{student.revokedAt&&<time>{new Date(student.revokedAt).toLocaleDateString('pt-BR')}</time>}<ManagementStatus tone={student.attentionReasons.includes('draft') ? 'warning' : student.attentionReasons.length ? 'error' : student.currentProgram ? 'success' : 'neutral'}>{student.relationshipStatus==='revoked' ? 'Inativo' : !student.currentProgram ? 'Sem plano de treino' : student.attentionReasons.includes('draft')?'Alterações não enviadas':student.attentionReasons.length?'Precisa de atenção':'Plano atualizado'}</ManagementStatus></div><span>›</span></Link>)}
 {!loading&&!error&&pageKey===resultKey&&!visiblePage.items.length&&<p>Nenhum aluno encontrado.</p>}{loading&&<p role="status">{t("Carregando…")}</p>}{visiblePage.hasMore&&<Button disabled={loading || Boolean(error)} onClick={()=>{if(requesting.current)return;requesting.current=true;setLoading(true);setOffset(offset+20)}}>{t("Carregar mais")}</Button>}
 </ManagementLayout>
}
