import { appErrorMessage } from '../lib/app-errors.js'
import AccountPhone from '../components/AccountPhone.jsx'
import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import Link from '../components/ManagementLink.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useParams, useSearchParams } from 'react-router-dom'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import ProfessionalStudentIdentity from '../components/ProfessionalStudentIdentity.jsx'
import { ProfessionalSessionDetail, professionalDayLabel } from '../components/ProfessionalPrescription.jsx'
import { Button, TextArea } from '../components/ui.jsx'
import ProfessionalInsightsPreview from '../components/professional/insights/ProfessionalInsightsPreview.jsx'
import { confirmSheet } from '../sheets.jsx'
import { professionalDate } from '../lib/professional-ux.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import useManagementNavVisibility from '../components/useManagementNavVisibility.js'
import { professionalExecutionExercises } from '../lib/professional-execution-display.js'
import TrainingPlanPreview from '../components/training/TrainingPlanPreview.jsx'
import { weeklyPlanToWorkspace } from '../lib/training-workspace.js'
import { t } from '../lib/i18n.js'
import { ManagementEmpty, ManagementStatus } from '../components/ManagementUI.jsx'
import Icon from '../components/Icon.jsx'

function HistoricalPlan({ assignment, repo, onRevoke }) {
 const [version,setVersion]=useState(null),[error,setError]=useState('')
 const loading=useRef(false),alive=useRef(true)
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
 const load=async()=>{
  if(version||loading.current)return
  loading.current=true;setError('')
  try { const value=await repo.version(assignment.version_id);if(alive.current){if(!value)throw new Error('missing-version');setVersion(value)} }
  catch (failure) {if(alive.current)setError(appErrorMessage(failure, 'Não foi possível carregar o plano histórico.'))}
  finally {loading.current=false}
 }
 return <details className="professional-historical-plan" onToggle={event=>{if(event.currentTarget.open)void load()}}>
  <summary><span><strong>{assignment.program_title}</strong><small>Enviado em {professionalDate(assignment.created_at)}</small></span><ManagementStatus tone={assignment.is_selected?'success':'neutral'}>{assignment.is_selected?'Em uso pelo aluno':assignment.status==='active'?'Disponível':'Encerrado'}</ManagementStatus></summary>
  {error&&<p role="alert" className="fpp-inline-notice" data-tone="error">{error}<Button onClick={load}>{t("Try again")}</Button></p>}
  {!version&&!error&&<p role="status">Carregando plano…</p>}
  {onRevoke&&assignment.status==='active'&&<Button onClick={()=>onRevoke(assignment)}>{t('End prescription')}</Button>}
  {version&&<TrainingPlanPreview state={weeklyPlanToWorkspace(version.weekly_plan,version.workout_titles)}/>}
 </details>
}
export default function ProfessionalStudentPage() {
 const {studentId}=useParams(),{user}=useAuth()
 return <StudentProfile key={`${user?.id}:${studentId}`} studentId={studentId} professionalId={user?.id}/>
}
function StudentProfile({studentId,professionalId}) {
 const location=useLocation()
 const [params,setParams] = useSearchParams()
 const requestedExecution=params.get('execution')
 const selectExecution=(id,open)=>setParams(previous=>{const next=new URLSearchParams(previous);next.set('section','history');if(open)next.set('execution',id);else if(next.get('execution')===id)next.delete('execution');return next},{replace:true})
 const section = ['summary','training','history','notes','relationship'].includes(params.get('section')) ? params.get('section') : 'summary'
 const repo=useMemo(()=>createProfessionalWorkflowRepository({client:getBrowserSupabaseClient()}),[])
 const [data,setData]=useState(null),[error,setError]=useState(''),[reload,setReload]=useState(0)
 const [notes,setNotes]=useState([]),[noteDraft,setNoteDraft]=useState(''),[noteLoading,setNoteLoading]=useState(true),[noteSaving,setNoteSaving]=useState(false),[noteError,setNoteError]=useState(''),[noteRetry,setNoteRetry]=useState(0)
 const [historyPage,setHistoryPage]=useState({items:[],total:0,offset:0,hasMore:false}),[historyLoading,setHistoryLoading]=useState(true),[historyLoadingMore,setHistoryLoadingMore]=useState(false),[historyError,setHistoryError]=useState(''),[historyRetry,setHistoryRetry]=useState(0)
 useRelationshipRefresh(() => setReload(value => value + 1))
 const noteSubmitting=useRef(false)
 const sectionNavRef = useManagementNavVisibility(data)
 useEffect(()=>{let alive=true;Promise.all([repo.clientDetail(studentId),repo.studentPlanDraft(studentId),repo.relationshipCycles(studentId)]).then(async([detail,draft,cycles])=>{
  const active=cycles.some(cycle=>cycle.status==='active')
  const profile=detail || (!active && cycles.length ? await repo.historicalClientDetail(studentId) : null)
  if(alive){if(!profile){setData(null);setError('Não foi possível carregar este aluno.');return}setData({...profile,draft:active?draft:null,cycles,relationshipActive:active});setError('')}
 }).catch((failure)=>{if(alive)setError(appErrorMessage(failure, 'Não foi possível carregar este aluno.'))});return()=>{alive=false}},[repo,studentId,reload])
 useEffect(()=>{if(!data)return undefined;if(!data.relationshipActive){setNotes(data.notes||[]);setNoteLoading(false);return undefined}let alive=true;setNoteLoading(true);setNoteError('');repo.studentNotes(studentId).then(value=>{if(alive)setNotes(value)}).catch((failure)=>{if(alive)setNoteError(appErrorMessage(failure, 'Não foi possível carregar as anotações privadas.'))}).finally(()=>{if(alive)setNoteLoading(false)});return()=>{alive=false}},[repo,studentId,noteRetry,data])
 useEffect(()=>{if(!data)return undefined;let alive=true;setHistoryLoading(true);setHistoryError('');repo.executionPage({studentId,...(!data.relationshipActive?{historical:true}:{})}).then(page=>{if(alive)setHistoryPage(page)}).catch((failure)=>{if(alive)setHistoryError(appErrorMessage(failure, 'Não foi possível carregar o histórico de treinos.'))}).finally(()=>{if(alive)setHistoryLoading(false)});return()=>{alive=false}},[repo,studentId,historyRetry,data])
 const loadMoreHistory=async()=>{if(historyLoadingMore||!historyPage.hasMore)return;setHistoryLoadingMore(true);setHistoryError('');try{const next=await repo.executionPage({studentId,offset:historyPage.items.length,...(!data.relationshipActive?{historical:true}:{})});setHistoryPage(current=>({...next,items:[...current.items,...next.items]}))}catch (failure){setHistoryError(appErrorMessage(failure, 'Não foi possível carregar o histórico de treinos.'))}finally{setHistoryLoadingMore(false)}}
 const addNote=async()=>{if(!data?.relationshipActive||noteSubmitting.current||!noteDraft.trim())return;noteSubmitting.current=true;setNoteSaving(true);setNoteError('');try{const saved=await repo.addStudentNote({studentId,body:noteDraft});setNotes(current=>[saved,...current]);setNoteDraft('')}catch (failure){setNoteError(appErrorMessage(failure, 'Não foi possível salvar a anotação.'))}finally{noteSubmitting.current=false;setNoteSaving(false)}}
 useEffect(()=>{const refresh=()=>setReload(value=>value+1);window.addEventListener('professional-plan-selection-changed',refresh);return()=>window.removeEventListener('professional-plan-selection-changed',refresh)},[])
 const plan=data?.assignments?.find(item=>item.status==='active')
 const selectedPlan=data?.assignments?.find(item=>item.is_selected===true)
 const latestAssignment=[...(data?.assignments || [])].sort((a,b)=>(Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0))[0]
 const summaryPlanTitle=data?.draft?.title || plan?.program_title || selectedPlan?.program_title || (!data?.relationshipActive ? latestAssignment?.program_title : null) || 'Nenhum plano criado'
 const unsentChanges=Boolean(data?.draft && data.draft.revision!==data.draft.sent_revision)
 const planStatus=data&&!data.relationshipActive ? 'Histórico dos planos compartilhados neste vínculo.' : selectedPlan ? `Usando seu plano: ${selectedPlan.program_title}` : data?.assignments?.length ? 'Não está usando seu plano. O aluno está usando treinos pessoais ou outro plano.' : 'Nenhum plano seu está em uso.'
 return <ManagementLayout className="professional-student-page" title="Perfil do aluno" action={data?.relationshipActive&&<Link className="management-button management-button-primary" to={`/professional/students/${studentId}/plan`}><Icon name="clipboard"/>{data.draft || plan ? 'Gerenciar plano' : 'Criar plano'}</Link>} backTo={location.state?.studentsBackTo?.startsWith('/professional/students?')?location.state.studentsBackTo:'/professional/students'} backState={{studentsScroll:location.state?.studentsScroll||0}}>
 {error&&<p role="alert" className="fpp-inline-notice" data-tone="error">{error}<Button onClick={()=>setReload(x=>x+1)}>{t("Try again")}</Button></p>}
 {!data&&!error&&<p className="professional-student-list-loading" role="status">Carregando perfil do aluno…</p>}
 {data&&<><ProfessionalStudentIdentity data={data} compact={!['summary','training'].includes(section)} action={data.relationshipActive ? <AccountPhone userId={studentId} iconOnly contactLabel="Conversar"/> : undefined}/>
 <nav ref={sectionNavRef} className="management-section-nav fpp-scroll-tabs" aria-label="Seções do aluno">{[['summary','Resumo'],['training','Plano'],['history','Histórico'],['notes','Anotações'],['relationship','Vínculo']].map(([value,label])=><Link key={value} to={`?section=${value}`} aria-current={section===value?'page':undefined}>{label}</Link>)}</nav>
 {!data.relationshipActive&&<p className="professional-student-closed-notice" role="status">Vínculo encerrado{data.cycles[0]?.revoked_at ? ` em ${professionalDate(data.cycles[0].revoked_at)}` : ''}. O histórico continua disponível para consulta.</p>}
 <section className="professional-student-overview" hidden={section!=='summary'} aria-label="Resumo do acompanhamento">
  <div className="professional-student-plan-overview"><div className="professional-student-plan-heading"><h2>{data.relationshipActive?'Plano do aluno':'Último plano'}</h2>{unsentChanges&&<ManagementStatus tone="warning">Alterações não enviadas</ManagementStatus>}</div><h3 data-empty={!data.draft&&!plan&&!selectedPlan&&!latestAssignment || undefined}>{summaryPlanTitle}</h3><p>{planStatus}</p><div className="professional-student-plan-links">{data.relationshipActive?<Link className="management-button" to={`/professional/students/${studentId}/plan`}>{data.draft || plan ? 'Gerenciar plano' : 'Criar plano'}</Link>:<Link className="management-button" to="?section=training">Consultar planos</Link>}<Link to="?section=history">Ver histórico de treinos<Icon name="chevronRight"/></Link></div></div>
  {data.relationshipActive&&section==='summary'&&<div className="professional-student-task-links"><Link to={`/professional/students/${studentId}/periodization`}><Icon name="calendar"/><span><strong>{t('Training cycles')}</strong><small>Organize as etapas do treino</small></span><Icon name="chevronRight"/></Link><Link to="?section=notes"><Icon name="clipboard"/><span><strong>Anotações privadas</strong><small>Registre orientações e observações</small></span><Icon name="chevronRight"/></Link></div>}
 </section>
 {data.relationshipActive&&section==='summary'&&<ProfessionalInsightsPreview studentId={studentId}/>}
 <section className="card fpp-card-flow professional-student-current-plan" hidden={section!=='training'}><h2>{data.relationshipActive?'Plano atual':'Planos do vínculo'}</h2><p className="student-active-plan-status" role="status">{planStatus}</p><h3 data-empty={!data.draft&&!plan&&!selectedPlan&&!latestAssignment || undefined}>{summaryPlanTitle}</h3><p>{unsentChanges ? 'Alterações não enviadas' : plan ? `Plano enviado em ${professionalDate(plan.created_at)}` : data.relationshipActive ? 'Crie o primeiro plano para este aluno.' : data.assignments?.length ? 'Consulte abaixo os planos enviados durante este vínculo.' : 'Nenhum plano disponível neste vínculo.'}</p>{data.relationshipActive&&section==='training'&&<div className="professional-student-plan-links"><Link className="management-button management-button-primary" to={`/professional/students/${studentId}/plan`}>{data.draft || plan ? 'Gerenciar plano' : `Criar plano para ${data.displayName || 'aluno'}`}</Link><Link className="management-button" to={`/professional/students/${studentId}/periodization`}>{t('Training cycles')}</Link></div>}{!data.relationshipActive&&data.assignments?.map(item=><p key={item.id}>{item.program_title} · Plano histórico · {professionalDate(item.created_at)}</p>)}</section>
 <section className="card professional-student-sent-plans" hidden={!['training','history'].includes(section)}><h2>Planos enviados</h2>{!data.assignments?.length&&<ManagementEmpty title="Nenhum plano enviado" description="Os planos enviados ao aluno ficarão disponíveis aqui."/>}{data.assignments?.map(assignment=><HistoricalPlan key={assignment.id} assignment={assignment} repo={repo} onRevoke={data.relationshipActive?item=>confirmSheet({title:t('End prescription?'),message:t('The plan will be unavailable for new workouts. History will be preserved.'),confirmText:t('End prescription'),onConfirm:async()=>{await repo.revokeAssignment(item.id);setReload(value=>value+1);return true}}):undefined}/>)}</section>
 <section className="card professional-execution-history" hidden={section!=='history'}><h2>{t("Histórico de treinos")}</h2>
 {historyLoading&&<p role="status">Carregando histórico de treinos…</p>}
 {historyError&&<p role="alert">{historyError}<Button aria-label={historyPage.items.length?'Tentar carregar mais treinos':'Tentar carregar histórico'} onAction={historyPage.items.length?loadMoreHistory:()=>setHistoryRetry(value=>value+1)}>{t("Try again")}</Button></p>}
 {!historyLoading&&!historyError&&!historyPage.items.length&&<ManagementEmpty icon="dumbbell" title="Nenhum treino registrado" description="Os treinos realizados pelo aluno aparecerão aqui."/>}
 {requestedExecution&&!historyLoading&&!historyPage.items.some(item=>item.id===requestedExecution)&&<p role="status">{historyPage.hasMore?'Este treino não está entre os treinos carregados. Carregue mais para procurar no histórico autorizado.':'Treino indisponível neste contexto.'}</p>}
 {historyPage.items.map(item=>{const payload=item.payload||{},snapshot=item.prescriptionSnapshot||{},exercises=professionalExecutionExercises(item),title=payload.workoutName||payload.workoutTitle||snapshot.workoutTitle||professionalDayLabel(item.dayKey),status=item.status==='completed'?'Concluído':item.status==='abandoned'?'Interrompido':'Em andamento';return <details className="professional-execution-card" key={item.id} id={`execution-${item.id}`} open={requestedExecution===item.id} onToggle={event=>{if(event.currentTarget.open!==(requestedExecution===item.id))selectExecution(item.id,event.currentTarget.open)}}><summary><span className="professional-execution-card-date">{professionalDate(item.startedAt)}<span className={`professional-execution-status is-${item.status}`}>{status}</span></span><strong>{title}</strong><span className="professional-execution-card-exercises">{exercises.length?exercises.join(' · '):'Exercícios não informados'}</span></summary><ProfessionalSessionDetail execution={{...item,prescription_snapshot:item.prescriptionSnapshot}}/></details>})}
 {historyPage.hasMore&&!historyError&&<Button aria-label="Carregar mais treinos" disabled={historyLoadingMore} onAction={loadMoreHistory}>{historyLoadingMore?'Carregando…':'Carregar mais treinos'}</Button>}
 </section>
 <section className="card professional-private-notes" hidden={section!=='notes'}><h2>Anotações privadas</h2><p className="professional-student-section-help">Visíveis apenas para você.</p>
 {noteError&&<p role="alert">{noteError}<Button aria-label="Tentar carregar anotações" onClick={()=>setNoteRetry(value=>value+1)}>{t("Try again")}</Button></p>}
 {noteLoading&&<p role="status">Carregando anotações…</p>}
 {data.relationshipActive&&<div className="professional-note-composer"><label htmlFor="student-private-note">Nova anotação</label><TextArea id="student-private-note" aria-label="Nova anotação privada" placeholder="Registre uma observação sobre este aluno…" maxLength={2000} value={noteDraft} onChange={e=>setNoteDraft(e.target.value)}/>
 <Button aria-label="Enviar anotação privada" disabled={noteSaving||!noteDraft.trim()} onAction={addNote}>{noteSaving?'Enviando…':'Enviar anotação privada'}</Button></div>}
 {!noteLoading&&!noteError&&!notes.length&&<ManagementEmpty title="Nenhuma anotação ainda" description={data.relationshipActive?'Use o campo acima para guardar suas observações.':'Não há anotações neste vínculo.'}/>}
 <div className="professional-private-note-list">{notes.map(item=><article className="professional-private-note" key={item.id}><p>{item.body}</p><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</time></article>)}</div>
 </section>
 <section className="card professional-student-relationship" hidden={section!=='relationship'}><h2>{t("Vínculo")}</h2>
 {data.cycles.filter(cycle=>cycle.status==='active').map(cycle=><div key={cycle.id}><h3>Vínculo atual</h3><p>Desde {professionalDate(cycle.accepted_at||cycle.created_at)}</p></div>)}
 {data.cycles.some(cycle=>cycle.status==='revoked')&&<><h3>{t("Histórico")}</h3>{data.cycles.filter(cycle=>cycle.status==='revoked').map(cycle=><p key={cycle.id}>{professionalDate(cycle.accepted_at||cycle.created_at)} → {professionalDate(cycle.revoked_at)}</p>)}</>}
 {data.relationshipActive&&<Button onClick={()=>confirmSheet({title:'Encerrar vínculo?',message:'O histórico do aluno será preservado.',confirmText:'Encerrar vínculo',danger:true,onConfirm:async()=>{const relation=data.cycles.find(cycle=>cycle.status==='active'&&cycle.professional_user_id===professionalId);if(!relation)return false;await repo.revokeRelationship(relation.id);setReload(x=>x+1);return true}})}>{t("Encerrar vínculo")}</Button>}</section>
 </>}
 </ManagementLayout>
}
