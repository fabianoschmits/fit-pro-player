import ProfessionalProgramSourcePicker from '../components/professional/ProfessionalProgramSourcePicker.jsx'
import {t} from '../lib/i18n.js'
import { appErrorMessage } from '../lib/app-errors.js'
import Icon from '../components/Icon.jsx'
import Link from '../components/ManagementLink.jsx'
import RoutineMuscleThumb from '../components/RoutineMuscleThumb.jsx'
import { ProfessionalPrescription } from '../components/ProfessionalPrescription.jsx'
import { confirmSheet } from '../sheets.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { createProfessionalWorkflowRepository, programMuscleRoutine } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { canWriteActiveSession } from '../lib/active-session-writer.js'
import { storageKeyForScope } from '../lib/local-state-scope.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import ProfessionalProgramEditor from '../components/ProfessionalProgramEditor.jsx'
import { ActionGroup, ActionMenu, Button, TextField } from '../components/ui.jsx'
import { ManagementPanel } from '../components/ManagementUI.jsx'
import './professional-models.css'
const canonical = value => JSON.stringify(value, (_,item)=>item && typeof item==='object' && !Array.isArray(item) ? Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])) : item)
const modelMetadata = value => ({title:(value?.title || '').trim(),description:(value?.description || '').trim(),objective:(value?.objective || '').trim()})
const publicationConflict = () => Object.assign(new Error('revision-conflict'),{code:'revision-conflict'})
const compatibleModelDraft = value => typeof value?.title==='string' && Array.isArray(value?.workspace?.routines) && value.workspace.routines.every(routine=>routine && typeof routine.id==='string' && Array.isArray(routine.ex)) && value.workspace.week && typeof value.workspace.week==='object' && !Array.isArray(value.workspace.week)
export default function ProfessionalPrograms() {
 const location=useLocation(),{programId}=useParams()
 return <Templates key={location.pathname} base={location.pathname.startsWith('/professional/programs')?'/professional/programs':'/professional/templates'} editing={location.pathname.endsWith('/edit')} programId={programId} creating={location.pathname.endsWith('/new')}/>
}
function ModelLibrary({ page, query, archived, loading, error, body, base, onSearch, onStatus, onLoadMore }) {
 const empty = !loading && !error && !page.items.length
 const total = page.total ?? page.items.length
 const resultLabel = query
   ? `${total} ${total === 1 ? 'modelo encontrado' : 'modelos encontrados'}`
   : `${total} ${total === 1 ? 'modelo' : 'modelos'} ${archived ? total === 1 ? 'arquivado' : 'arquivados' : total === 1 ? 'ativo' : 'ativos'}`
 return <section className="professional-model-library" aria-label="Biblioteca de modelos">
   <div className="professional-model-tools">
     <div className="professional-model-filter" role="group" aria-label="Estado dos modelos">
       {[['active','Ativos'],['archived','Arquivados']].map(([value,label]) => <Button key={value} activation="immediate" aria-pressed={archived === (value === 'archived')} onClick={() => onStatus(value)}>{label}</Button>)}
     </div>
     <label className="professional-model-search" htmlFor="professional-model-search">
       <span>Buscar modelo</span>
       <span className="professional-model-search-field"><Icon name="magnifier" /><TextField id="professional-model-search" placeholder="Nome do modelo" value={query} onChange={event => onSearch(event.target.value)} autoComplete="off" /></span>
     </label>
   </div>
   <div className="professional-model-results">
     <p className="professional-model-count" role="status">{loading ? t('Carregando…') : !error ? resultLabel : ''}</p>
     {query && <Button variant="plain" activation="immediate" onClick={() => onSearch('')}>Limpar busca</Button>}
   </div>
   {empty && <div className="professional-model-empty">
     <Icon name={query ? 'magnifier' : 'clipboard'} />
     <h2>{query ? t('Nenhum modelo encontrado.') : archived ? 'Nenhum modelo arquivado.' : t('Nenhum modelo ainda.')}</h2>
     <p>{query ? 'Tente outro nome ou limpe a busca.' : archived ? 'Os modelos que você arquivar aparecerão aqui.' : 'Crie um modelo para reutilizar seus treinos com os alunos.'}</p>
     {!query && !archived && <Link className="management-button" to={`${base}/new`}>Criar modelo</Link>}
   </div>}
   <div className="professional-model-list" aria-busy={loading}>
     {page.items.map(item => {
       const routine = programMuscleRoutine(item)
       return <Link className="management-record professional-model-row" key={item.id} to={`${base}/${item.id}`}>
         <span className="management-template-icon professional-model-artwork" aria-hidden="true">{routine.ex.length ? <RoutineMuscleThumb routine={routine} body={body} /> : <Icon name="clipboard" />}</span>
         <div className="professional-model-copy">
           <strong>{item.title}</strong>
           {item.objective && <p className="professional-model-objective">{item.objective}</p>}
           <div className="professional-model-facts">
             <span data-empty={item.workoutCount == null}>{item.workoutCount == null ? 'Treinos não informados' : item.workoutCount === 1 ? '1 treino' : t('{0} workouts',item.workoutCount)}</span>
             {item.studentCount != null && <span>{item.studentCount} {item.studentCount === 1 ? 'aluno' : 'alunos'}</span>}
           </div>
         </div>
         <span className="professional-model-open" aria-hidden="true"><Icon name="chevronRight" /></span>
       </Link>
     })}
   </div>
   {page.hasMore && <Button className="professional-model-load-more" disabled={loading || Boolean(error)} onClick={onLoadMore}>{t('Carregar mais')}</Button>}
 </section>
}
function Templates({programId,creating,editing,base}) {
 const repo=useMemo(()=>createProfessionalWorkflowRepository({client:getBrowserSupabaseClient()}),[]),nav=useNavigate()
 const [params,setParams]=useSearchParams(),archived=params.get('status')==='archived'
 const body='male',storedDrafts=useStore(s=>s.S.professionalProgramDrafts)
 const sessionReadOnly=useUI(s=>s.sessionReadOnly)
 const listRequest=useRef(true),publicationRequest=useRef(false),draftIdentity=useRef(null)
 const [history,setHistory]=useState([]),[choosingStudent,setChoosingStudent]=useState(false)
 const [page,setPage]=useState({items:[],hasMore:false,nextOffset:0}),[query,setQuery]=useState(''),[offset,setOffset]=useState(0),[program,setProgram]=useState(null),[version,setVersion]=useState(null),[title,setTitle]=useState(''),[error,setError]=useState(''),[loaded,setLoaded]=useState(false),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0),[deleteError,setDeleteError]=useState(''),[deleteBlocked,setDeleteBlocked]=useState(false)
 if(program && !draftIdentity.current){
   const currentKey=`model:${programId}:${version?.id || 'draft'}`,prefix=`model:${programId}:`
   const recovered=Object.entries(storedDrafts || {}).filter(([key,value])=>key.startsWith(prefix)&&compatibleModelDraft(value)).sort(([,a],[,b])=>String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))[0]?.[0]
   const key=compatibleModelDraft(storedDrafts?.[currentKey])?currentKey:recovered || currentKey
   const saved=storedDrafts?.[key],base=saved?.baseMetadata
   const baseMetadata=compatibleModelDraft(saved)?base&&['title','description','objective'].every(field=>typeof base[field]==='string')?modelMetadata(base):null:modelMetadata(program)
   draftIdentity.current={key,versionId:key.slice(prefix.length)==='draft'?null:key.slice(prefix.length),baseMetadata}
 }
 const publishModel = async (weeklyPlan,metadata,workoutTitles,baseMetadata=draftIdentity.current?.baseMetadata) => {
   if(publicationRequest.current)throw publicationConflict()
   publicationRequest.current=true
   const owner=useStore.getState().getScopeToken()
   const assertOwner=()=>{if(!useStore.getState().isScopeCurrent(owner)||useUI.getState().sessionReadOnly||!canWriteActiveSession(storageKeyForScope(owner.scope)))throw publicationConflict()}
   try{
     assertOwner()
     const intended=modelMetadata(metadata),baseline=baseMetadata&&modelMetadata(baseMetadata),expected=draftIdentity.current?.versionId ?? null
     const read=async()=>{const [item,versions]=await Promise.all([repo.program(programId),repo.versions(programId)]);return {item,latest:versions[0] || null}}
     const matches=({item,latest})=>item&&!item.archived&&latest&&canonical(modelMetadata(item))===canonical(intended)&&canonical(latest.weekly_plan)===canonical(weeklyPlan)&&canonical(latest.workout_titles || {})===canonical(workoutTitles)
     const current=await read();assertOwner()
     if(matches(current))return programId
     if(!baseline)throw publicationConflict()
     if(!current.item||current.item.archived||(current.latest?.id || null)!==expected)throw publicationConflict()
     const currentMetadata=canonical(modelMetadata(current.item))
     if(currentMetadata!==canonical(baseline)&&currentMetadata!==canonical(intended))throw publicationConflict()
     if(currentMetadata!==canonical(intended)){await repo.updateProgramMetadata({programId,...intended});assertOwner()}
     const confirmed=await read();assertOwner()
     if(matches(confirmed))return programId
     if(!confirmed.item||confirmed.item.archived||(confirmed.latest?.id || null)!==expected||canonical(modelMetadata(confirmed.item))!==canonical(intended))throw publicationConflict()
     await repo.publishProgramDraft({programId,weeklyPlan,workoutTitles});assertOwner()
     return programId
   }finally{publicationRequest.current=false}
 }
 const changeList = action => {listRequest.current=true;setLoading(true);setError('');action()}
 const loadMore = () => {if(listRequest.current||loading||error||!page.hasMore)return;changeList(()=>setOffset(page.nextOffset ?? page.items.length))}
 const archiveProgram=()=>confirmSheet({title:program.archived?'Restaurar modelo?':'Arquivar modelo?',message:'Os planos criados como cópias para alunos continuarão independentes.',confirmText:program.archived?'Restaurar':'Arquivar',onConfirm:async()=>{await repo.updateProgram(programId,{title:program.title,description:program.description || '',archived:!program.archived});nav(base);return true}})
 const requestDelete=()=>confirmSheet({title:'Excluir modelo permanentemente?',message:'Esta ação não pode ser desfeita. Modelos atribuídos ou com histórico serão preservados e poderão ser arquivados.',confirmText:'Excluir modelo',danger:true,onConfirm:async()=>{try{await repo.deleteProgram(programId);nav(base)}catch(cause){const blocked=cause?.message==='professional-program-in-use';setDeleteBlocked(blocked);setDeleteError(blocked?(program.archived?'Este modelo já está arquivado; o histórico permanece preservado.':'Este modelo já foi usado por um aluno e precisa ser arquivado para preservar o histórico.'):appErrorMessage(cause, 'Não foi possível excluir o modelo. Tente novamente.'))}return true}})
 useEffect(()=>{let alive=true;listRequest.current=true;setLoading(true);setError('');if(!offset)setPage({items:[],hasMore:false,nextOffset:0});const load=async()=>{try{if(programId){const [item,versions]=await Promise.all([repo.program(programId),repo.versions(programId)]);if(alive){setProgram(item);setVersion(versions[0]);setHistory(versions)}}else if(!creating){const next=await repo.programPage({search:query,offset,archived});if(alive)setPage(old=>({...next,nextOffset:(next.offset ?? offset)+next.items.length,items:[...new Map((offset?[...old.items,...next.items]:next.items).map(item=>[item.id,item])).values()]}))}if(alive)setLoaded(true)}catch (failure){if(alive)setError(appErrorMessage(failure, 'Não foi possível carregar os modelos.'))}finally{if(alive){listRequest.current=false;setLoading(false)}}};const timer=setTimeout(load,150);return()=>{alive=false;clearTimeout(timer)}},[repo,programId,creating,query,offset,archived,retry])
 return <ManagementLayout title={program?.title || 'Modelos'} subtitle={program?(editing?'Editando modelo':'Modelo de treino reutilizável'):creating?'Novo modelo':'Treinos reutilizáveis. Usar um modelo cria uma cópia para o aluno; o modelo original não muda.'} backTo={programId||creating?base:'/professional'} action={!programId&&!creating&&<Link className="management-button" to={`${base}/new`}>Novo modelo</Link>}>
 {error&&<p role="alert" className="fpp-inline-notice" data-tone="error">{error}<Button disabled={loading} onClick={()=>{if(!listRequest.current)changeList(()=>setRetry(value=>value+1))}}>{t("Try again")}</Button></p>}
 {creating?<ManagementPanel title="Novo modelo" description="Dê um nome ao modelo. Em seguida você monta os treinos e a semana." className="fpp-panel-flow"><label className="fpp-form-field" htmlFor="professional-model-title"><span>Nome do modelo</span><TextField id="professional-model-title" value={title} maxLength={160} onChange={e=>setTitle(e.target.value)}/></label><ActionGroup><Button variant="primary" disabled={!title.trim()} onAction={async()=>{const item=await repo.createProgram(null,title);nav(`${base}/${item.id}/edit`)}}>Criar e montar modelo</Button></ActionGroup></ManagementPanel>:program?<>{deleteError&&<div className="management-delete-warning" role="alert"><p>{deleteError}</p>{deleteBlocked&&!program.archived&&<Button onAction={archiveProgram}>Arquivar modelo</Button>}</div>}<details open={params.get('view')==='versions'} className="card fpp-details-flow fpp-screen-model-options"><summary>Opções e versões anteriores do modelo</summary>
 <div className="fpp-details-body"><ActionMenu label={t('More')} items={[
 {id:'duplicate',label:t('Duplicate template'),icon:'clipboard',onSelect:async()=>{const result=await repo.duplicateProgram({programId,title:program.title+' · '+t('Copy')});nav(base+'/'+result.program.id)}},
 {id:'archive',label:t(program.archived?'Restaurar modelo':'Arquivar modelo'),icon:'clipboard',onSelect:archiveProgram},
 {id:'delete',label:t('Delete template'),icon:'trash',onSelect:requestDelete},
 ]}/><div className="fpp-history-list">{history.map(item=><details key={item.id}><summary>{item.version_number!=null?'Versão '+item.version_number+' · ':''}salvo em {new Date(item.published_at || item.created_at).toLocaleDateString('pt-BR')}</summary><ProfessionalPrescription plan={item.weekly_plan}/></details>)}</div></div>
 </details>{choosingStudent&&<ProfessionalProgramSourcePicker mode="students" repo={repo} onCancel={()=>setChoosingStudent(false)} onChoose={student=>nav('/professional/students/'+student.studentUserId+'/plan?template='+programId)}/>}{!editing&&<><p role="status">{program.archived?'Modelo arquivado':version?.published_at?'Modelo publicado'+(version.version_number!=null?' · versão '+version.version_number:''):'Modelo em rascunho — ainda não publicado'}</p>{program.objective&&<p>{program.objective}</p>}{program.description&&<p className="muted">{program.description}</p>}{program.archived&&<Button variant="primary" onAction={archiveProgram}>Restaurar modelo</Button>}{!program.archived&&<Button variant="primary" onClick={()=>setChoosingStudent(true)}>{t('Use with student')}</Button>}{!program.archived&&<Link className="management-button" to={`${base}/${programId}/edit`}>Editar modelo</Link>}<ProfessionalPrescription plan={version?.weekly_plan||{}}/></>}{editing&&!program.archived&&<ProfessionalProgramEditor publicationDisabled={sessionReadOnly} draftKey={draftIdentity.current.key} publicationWarning={draftIdentity.current.versionId!==(version?.id || null)?t('Your data changed in another session. Refresh and try again.'):''} initialPlan={version?.weekly_plan} initialMetadata={{title:program.title,description:program.description || '',objective:program.objective || '',workoutTitles:version?.workout_titles || {}}} onCancel={()=>nav(base)} onPublish={publishModel} onPublished={()=>nav(base)}/>}</>:programId?!error&&(loading?<p role="status">{t("Carregando…")}</p>:loaded?<p>Modelo não encontrado.</p>:null):<ModelLibrary page={page} query={query} archived={archived} loading={loading} error={error} body={body} base={base} onSearch={value=>{if(value!==query)changeList(()=>{setQuery(value);setOffset(0)})}} onStatus={value=>{if(archived===(value==='archived'))return;changeList(()=>{setParams(previous=>{const next=new URLSearchParams(previous);next.set('status',value);return next});setOffset(0)})}} onLoadMore={loadMore}/>}
 </ManagementLayout>
}
