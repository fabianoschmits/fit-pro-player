import {t} from '../lib/i18n.js'
import { appErrorMessage } from '../lib/app-errors.js'
import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import Link from '../components/ManagementLink.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { ManagementAvatar, ManagementEmpty, ManagementStatus } from '../components/ManagementUI.jsx'
import { Button, SearchField } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import { professionalDate } from '../lib/professional-ux.js'

const filters = [['active','Ativos'],['attention','Atenção'],['without_program','Sem plano'],['inactive','Inativos']]
const listTitles = {active:'Alunos ativos',attention:'Alunos que precisam de atenção',without_program:'Alunos sem plano',inactive:'Alunos inativos'}

function StudentRecord({student, backTo}) {
 const navigate=useNavigate()
 const destination=`/professional/students/${student.studentUserId}`
 const inactive=student.relationshipStatus==='revoked'
 const reasons=student.attentionReasons || []
 const status=inactive?'Inativo':reasons.includes('draft')?'Alterações não enviadas':!student.currentProgram?'Vínculo ativo':reasons.length?'Precisa de atenção':'Plano atualizado'
 const tone=inactive?'neutral':reasons.includes('draft')?'warning':!student.currentProgram?'neutral':reasons.length?'error':'success'
 const openStudent=event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  navigate(destination,{state:{studentsBackTo:backTo,studentsScroll:window.scrollY}})
 }
 return <Link className="professional-student-row" aria-label={`Abrir perfil de ${student.displayName}`} onClick={openStudent} to={destination}>
  <div className="professional-student-row-person"><ManagementAvatar name={student.displayName} avatarRef={student.avatarRef} userId={student.studentUserId}/><div><strong>{student.displayName}</strong><small>{inactive ? `Vínculo encerrado${student.revokedAt ? ` em ${professionalDate(student.revokedAt)}` : ''}` : student.relationshipCreatedAt ? `Aluno desde ${professionalDate(student.relationshipCreatedAt)}` : 'Aluno vinculado'}</small></div></div>
  <div className="professional-student-row-plan"><span data-empty={!student.currentProgram || undefined}>{student.currentProgram ? student.currentProgram.title || 'Plano sem título' : 'Sem plano de treino'}</span><small data-empty={!student.lastActivityAt || undefined}>{student.lastActivityAt ? `Última atividade em ${professionalDate(student.lastActivityAt)}` : 'Sem atividade registrada'}</small></div>
  <ManagementStatus tone={tone}>{status}</ManagementStatus>
  <span className="professional-student-row-open"><span>Abrir perfil</span><Icon name="chevronRight"/></span>
 </Link>
}
export default function ProfessionalStudents() {
 const location=useLocation(),{user}=useAuth(), [params,setParams]=useSearchParams(),repo=useMemo(()=>createProfessionalWorkflowRepository({client:getBrowserSupabaseClient()}),[])
 const query=params.get('q')||'',status=['active','attention','without_program','inactive'].includes(params.get('status'))?params.get('status'):'active',offset=Math.max(0,Number(params.get('offset'))||0)
 const change=(key,value)=>setParams(previous=>{const next=new URLSearchParams(previous);value?next.set(key,value):next.delete(key);if(key!=='offset')next.delete('offset');return next},{replace:true})
 const setQuery=value=>change('q',value),setStatus=value=>change('status',value),setOffset=value=>change('offset',String(value||0))
 const [page,setPage]=useState({items:[],hasMore:false,total:null}),[error,setError]=useState(''),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0)
 const resultKey=`${user?.id}:${query}:${status}:${retry}`
 const [pageKey,setPageKey]=useState(null)
 const visiblePage=pageKey===resultKey?page:{items:[],hasMore:false,total:null}
 const requesting=useRef(false)
 const cache=useRef({key:null,pages:new Map()})
 useRelationshipRefresh(() => {cache.current={key:null,pages:new Map()};setRetry(value => value + 1)})
 useEffect(()=>{let alive=true;requesting.current=true;setLoading(true);setError('');const timer=setTimeout(()=>(async()=>{const key=`${user?.id}:${query}:${status}:${retry}`;if(cache.current.key!==key)cache.current={key,pages:new Map()};const pages=cache.current.pages;for(let start=0;start<=offset;start+=20){if(!alive)return null;if(!pages.has(start)){const next=await repo.studentPage({search:query,status,offset:start,limit:20});if(!alive)return null;pages.set(start,next)}if(!pages.get(start).hasMore)break}const loaded=[...pages.entries()].filter(([start])=>start<=offset).sort(([a],[b])=>a-b).map(([,page])=>page);return {...loaded.at(-1),items:[...new Map(loaded.flatMap(page=>page.items).map(item=>[item.studentUserId,item])).values()]}})().then(result=>{if(alive&&result){setPage(result);setPageKey(resultKey);setError('')}}).catch((failure)=>{if(alive)setError(appErrorMessage(failure, 'Não foi possível carregar os alunos.'))}).finally(()=>{if(alive){requesting.current=false;setLoading(false)};if(alive&&Number.isFinite(location.state?.studentsScroll))requestAnimationFrame(()=>window.scrollTo(0,location.state.studentsScroll))}),200);return()=>{alive=false;clearTimeout(timer)}},[repo,user?.id,query,status,offset,retry,resultKey,location.state?.studentsScroll])
 useEffect(()=>{const refresh=()=>setRetry(value=>value+1);window.addEventListener('professional-plan-selection-changed',refresh);return()=>window.removeEventListener('professional-plan-selection-changed',refresh)},[])
 const filtered=Boolean(query || status!=='active')
 const clearFilters=()=>setParams(previous=>{const next=new URLSearchParams(previous);next.delete('q');next.delete('status');next.delete('offset');return next},{replace:true})
 const count=Number.isSafeInteger(visiblePage.total) ? (visiblePage.hasMore ? `${visiblePage.items.length} de ${visiblePage.total} alunos` : `${visiblePage.total} ${visiblePage.total===1?'aluno':'alunos'}`) : `${visiblePage.items.length} ${visiblePage.items.length===1?'aluno carregado':'alunos carregados'}`
 return <ManagementLayout className="professional-students-page" title="Meus alunos" subtitle="Acompanhe os planos e a evolução de cada aluno." backTo="/professional" action={<Link className="management-button management-button-primary" to="/professional/invites"><Icon name="personPlus"/>{t("Convidar aluno")}</Link>}>
 <div className="professional-student-filters"><SearchField onClear={() => { setQuery('') }} aria-label={t("Buscar aluno")} placeholder="Buscar pelo nome do aluno" value={query} onChange={e=>{setQuery(e.target.value)}}/><div className="management-filter" role="group" aria-label="Filtrar alunos">{filters.map(([value,label])=><Button appearance="custom" intent="quick" key={value} aria-pressed={status===value} onClick={()=>{setStatus(value)}}>{label}</Button>)}</div></div>
 {error&&<p role="alert" className="fpp-inline-notice" data-tone="error">{error}<Button onClick={()=>setRetry(x=>x+1)}>{t("Try again")}</Button></p>}
 <section className="professional-student-directory" aria-labelledby="student-list-title" aria-busy={loading}>
  <div className="professional-student-list-heading"><h2 id="student-list-title">{listTitles[status]}</h2>{!loading&&!error&&pageKey===resultKey&&<span aria-live="polite">{count}</span>}</div>
  {visiblePage.items.length>0&&<><div className="professional-student-list-columns" aria-hidden="true"><span>Aluno</span><span>Plano e atividade</span><span>Situação</span><span/></div><div className="professional-student-list">{visiblePage.items.map(student=><StudentRecord key={student.studentUserId} student={student} backTo={`/professional/students?${params}`}/>)}</div></>}
  {!loading&&!error&&pageKey===resultKey&&!visiblePage.items.length&&<ManagementEmpty icon="person2" title={query?'Nenhum aluno encontrado para esta busca':status==='attention'?'Nenhum aluno precisa de atenção':status==='without_program'?'Nenhum aluno sem plano':status==='inactive'?'Nenhum aluno inativo':'Seus alunos aparecerão aqui'} description={query?'Tente outro nome ou limpe os filtros.':status==='attention'?'Os alunos com pendências aparecerão nesta lista.':status==='without_program'?'Alunos vinculados que precisam de um plano aparecerão aqui.':status==='inactive'?'Vínculos encerrados ficam disponíveis para consulta nesta lista.':'Convide um aluno para começar a acompanhar seus treinos.'} action={filtered?<Button onClick={clearFilters}>Limpar filtros</Button>:<Link className="management-button" to="/professional/invites">Convidar aluno</Link>}/>}
  {loading&&<p className="professional-student-list-loading" role="status">Carregando alunos…</p>}
  {visiblePage.hasMore&&<div className="professional-student-list-footer"><Button disabled={loading || Boolean(error)} onClick={()=>{if(requesting.current)return;requesting.current=true;setLoading(true);setOffset(offset+20)}}>{t("Carregar mais")}</Button></div>}
 </section>
 </ManagementLayout>
}
