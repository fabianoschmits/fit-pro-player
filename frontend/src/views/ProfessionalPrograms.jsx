import {t} from '../lib/i18n.js'
import { appErrorMessage } from '../lib/app-errors.js'
import Icon from '../components/Icon.jsx'
import Link from '../components/ManagementLink.jsx'
import RoutineMuscleThumb from '../components/RoutineMuscleThumb.jsx'
import { ProfessionalPrescription } from '../components/ProfessionalPrescription.jsx'
import { confirmSheet } from '../sheets.jsx'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { createProfessionalWorkflowRepository, programMuscleRoutine } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { useStore } from '../store/useStore.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import ProfessionalProgramEditor from '../components/ProfessionalProgramEditor.jsx'
import { ActionGroup, Button, TextField } from '../components/ui.jsx'
import { ManagementPanel } from '../components/ManagementUI.jsx'
export default function ProfessionalPrograms() {
 const location=useLocation(),{programId}=useParams()
 return <Templates key={location.pathname} base={location.pathname.startsWith('/professional/programs')?'/professional/programs':'/professional/templates'} editing={location.pathname.endsWith('/edit')} programId={programId} creating={location.pathname.endsWith('/new')}/>
}
function Templates({programId,creating,editing,base}) {
 const repo=useMemo(()=>createProfessionalWorkflowRepository({client:getBrowserSupabaseClient()}),[]),nav=useNavigate()
 const [params,setParams]=useSearchParams(),archived=params.get('status')==='archived'
 const body=useStore(s=>s.S.body)
 const [history,setHistory]=useState([])
 const [page,setPage]=useState({items:[],hasMore:false}),[query,setQuery]=useState(''),[offset,setOffset]=useState(0),[program,setProgram]=useState(null),[version,setVersion]=useState(null),[title,setTitle]=useState(''),[error,setError]=useState(''),[loaded,setLoaded]=useState(false),[deleteError,setDeleteError]=useState(''),[deleteBlocked,setDeleteBlocked]=useState(false)
 const archiveProgram=()=>confirmSheet({title:program.archived?'Restaurar modelo?':'Arquivar modelo?',message:'Os planos criados como cópias para alunos continuarão independentes.',confirmText:program.archived?'Restaurar':'Arquivar',onConfirm:async()=>{await repo.updateProgram(programId,{title:program.title,description:program.description || '',archived:!program.archived});nav(base);return true}})
 const requestDelete=()=>confirmSheet({title:'Excluir modelo permanentemente?',message:'Esta ação não pode ser desfeita. Modelos atribuídos ou com histórico serão preservados e poderão ser arquivados.',confirmText:'Excluir modelo',danger:true,onConfirm:async()=>{try{await repo.deleteProgram(programId);nav(base)}catch(cause){const blocked=cause?.message==='professional-program-in-use';setDeleteBlocked(blocked);setDeleteError(blocked?(program.archived?'Este modelo já está arquivado; o histórico permanece preservado.':'Este modelo já foi usado por um aluno e precisa ser arquivado para preservar o histórico.'):appErrorMessage(cause, 'Não foi possível excluir o modelo. Tente novamente.'))}return true}})
 useEffect(()=>{let alive=true;const load=async()=>{try{if(programId){const [item,versions]=await Promise.all([repo.program(programId),repo.versions(programId)]);if(alive){setProgram(item);setVersion(versions[0]);setHistory(versions)}}else if(!creating){const next=await repo.programPage({search:query,offset,archived});if(alive)setPage(old=>({...next,items:offset?[...old.items,...next.items]:next.items}))}if(alive)setLoaded(true)}catch (failure){if(alive)setError(appErrorMessage(failure, 'Não foi possível carregar os modelos.'))}};const timer=setTimeout(load,150);return()=>{alive=false;clearTimeout(timer)}},[repo,programId,creating,query,offset,archived])
 return <ManagementLayout title={program?.title || 'Modelos'} backTo={programId||creating?base:'/professional'} action={!programId&&!creating&&<Link className="management-button" to={`${base}/new`}>Novo modelo</Link>}>
 {error&&<p role="alert" className="fpp-inline-notice" data-tone="error">{error}</p>}
 {creating?<ManagementPanel title="Novo modelo" description="Monte um modelo reutilizável para os seus alunos." className="fpp-panel-flow"><label className="fpp-form-field" htmlFor="professional-model-title"><span>Nome do modelo</span><TextField id="professional-model-title" value={title} maxLength={160} onChange={e=>setTitle(e.target.value)}/></label><ActionGroup><Button variant="primary" disabled={!title.trim()} onAction={async()=>{const item=await repo.createProgram(null,title);nav(`${base}/${item.id}`)}}>Criar modelo</Button></ActionGroup></ManagementPanel>:program?<>{deleteError&&<div className="management-delete-warning" role="alert"><p>{deleteError}</p>{deleteBlocked&&!program.archived&&<Button onAction={archiveProgram}>Arquivar modelo</Button>}</div>}<details open={params.get('view')==='versions'} className="card fpp-details-flow fpp-screen-model-options"><summary>Histórico e opções do modelo</summary>
 <div className="fpp-details-body"><ActionGroup>
 <Button onAction={async()=>{const result=await repo.duplicateProgram({programId,title:`${program.title} · cópia`});nav(`${base}/${result.program.id}`)}}>Duplicar modelo</Button>
 <Button onClick={archiveProgram}>{program.archived?'Restaurar modelo':'Arquivar modelo'}</Button>
 <Button variant="danger" onClick={requestDelete}>Excluir modelo</Button>
 </ActionGroup><div className="fpp-history-list">{history.map(item=><details key={item.id}><summary>Salvo em {new Date(item.published_at || item.created_at).toLocaleDateString('pt-BR')}</summary><ProfessionalPrescription plan={item.weekly_plan}/></details>)}</div></div>
 </details>{!editing&&<><p role="status">{program.archived?'Arquivado':version?.published_at?'Publicado':'Rascunho'}</p>{!program.archived&&<Link className="management-button" to={`${base}/${programId}/edit`}>Editar modelo</Link>}<ProfessionalPrescription plan={version?.weekly_plan||{}}/></>}{editing&&!program.archived&&<ProfessionalProgramEditor draftKey={`model:${programId}:${version?.id||'draft'}`} initialPlan={version?.weekly_plan} initialMetadata={{title:program.title,description:program.description || '',workoutTitles:version?.workout_titles || {}}} onCancel={()=>nav(base)} onPublish={async(weeklyPlan,metadata,workoutTitles)=>{await repo.updateProgramMetadata({programId,title:metadata.title,description:metadata.description});await repo.publishProgramDraft({programId,weeklyPlan,workoutTitles});return programId}} onPublished={()=>nav(base)}/>}</>:programId?loaded?<p>Modelo não encontrado.</p>:<p>{t("Carregando…")}</p>:<><div role="group" aria-label="Estado dos modelos">{[['active','Ativos'],['archived','Arquivados']].map(([value,label])=><Button key={value} aria-pressed={archived===(value==='archived')} onClick={()=>{setParams(previous=>{const next=new URLSearchParams(previous);next.set('status',value);return next});setOffset(0)}}>{label}</Button>)}</div><TextField aria-label="Buscar modelo" placeholder="Buscar modelo" value={query} onChange={e=>{setQuery(e.target.value);setOffset(0)}}/>{page.items.map(item=>{const routine=programMuscleRoutine(item);return <Link className="management-record card" key={item.id} to={`${base}/${item.id}`}><span className="management-template-icon">{routine.ex.length?<RoutineMuscleThumb routine={routine} body={body}/>:<Icon name="clipboard" />}</span><div><strong>{item.title}</strong><p>{item.workoutCount} treinos</p></div><span>›</span></Link>})}{page.hasMore&&<Button onClick={()=>setOffset(page.items.length)}>{t("Carregar mais")}</Button>}</>}
 </ManagementLayout>
}
