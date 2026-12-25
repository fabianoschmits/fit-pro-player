import { useMemo, useState, useEffect } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { useProfessionalResource } from '../features/professional/hooks/useProfessionalResource.js'
import { useProfessionalInsights } from '../lib/use-professional-insights.js'
import { assignmentLabel, deriveProfessionalPlanState, professionalPlanNextAction, professionalPlanStatus } from '../lib/professional-plan-state.js'
import { professionalBackLocation, professionalStudentSectionLocation } from '../lib/professional-workspace-navigation.js'
import { t } from '../lib/i18n.js'
import { professionalDate } from '../lib/professional-ux.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import ProfessionalStudentIdentity from '../components/ProfessionalStudentIdentity.jsx'
import ProfessionalStudentOverview from '../components/professional/student/ProfessionalStudentOverview.jsx'
import ProfessionalStudentEvolution from '../components/professional/student/ProfessionalStudentEvolution.jsx'
import ProfessionalStudentHistory from '../components/professional/student/ProfessionalStudentHistory.jsx'
import ProfessionalStudentNotes from '../components/professional/student/ProfessionalStudentNotes.jsx'
import { DAYS, normalizeWeeklyPlan } from '../lib/professional-program.js'
import { DAYN, DAYS as shortDays, exCount } from '../lib/format.js'
import { ProfessionalPrescription } from '../components/ProfessionalPrescription.jsx'
import './student-workspace.css'
import './professional-student-profile.css'
import { Button, ActionMenu } from '../components/ui.jsx'
import Link from '../components/ManagementLink.jsx'
import AccountPhone from '../components/AccountPhone.jsx'
import useManagementNavVisibility from '../components/useManagementNavVisibility.js'
import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import { confirmSheet } from '../sheets.jsx'
export default function ProfessionalStudentPage() {
 const {studentId}=useParams(),{user}=useAuth()
 return <StudentWorkspace key={user?.id+':'+studentId} studentId={studentId} accountId={user?.id}/>
}
function StudentWorkspace({studentId,accountId}) {
 const navigate=useNavigate()
 const location=useLocation(),[params]=useSearchParams(),[revision,setRevision]=useState(0)
 const section=['summary','training','evolution','history','notes','relationship'].includes(params.get('section'))?params.get('section'):'summary'
 const repo=useMemo(()=>createProfessionalWorkflowRepository({client:getBrowserSupabaseClient()}),[])
 const resource=useProfessionalResource({accountId,resourceKey:'student:'+studentId+':'+revision,load:async()=>{
  const cycles=await repo.relationshipCycles(studentId),relationshipActive=cycles.some(item=>item.status==='active')
  const detail=relationshipActive?await repo.clientDetail(studentId):cycles.length?await repo.historicalClientDetail(studentId):null
  if(!detail)throw new Error('student-unavailable')
  // The header shows one canonical plan status, so the draft state is part of
  // the student load. A draft read failure must not hide the student: it is
  // reported honestly in the header instead of failing the whole page.
  let draft=null,draftError=false
  if(relationshipActive){try{draft=await repo.studentPlanDraft(studentId)}catch{draftError=true}}
  return {...detail,cycles,relationshipActive,draft,draftError}
 }})
 useRelationshipRefresh(()=>setRevision(n=>n+1))
 useEffect(()=>{const change=()=>setRevision(n=>n+1);window.addEventListener('professional-plan-selection-changed',change);return()=>window.removeEventListener('professional-plan-selection-changed',change)},[])
 const data=resource.data,relationshipId=data?.cycles.find(c=>c.status==='active')?.id||data?.cycles[0]?.id
 const insights=useProfessionalInsights({studentId,limit:1,enabled:Boolean(data?.relationshipActive&&['summary','evolution','history'].includes(section))})
 const backTo=professionalBackLocation(location.state)
 const directory=professionalBackLocation({studentsBackTo:location.state?.studentsBackTo})
 const url=value=>professionalStudentSectionLocation(studentId,value,location.search)
 const menu=[
  {id:'switch',label:t('Switch student'),icon:'person2',onSelect:()=>navigate(directory,{state:{studentsScroll:location.state?.studentsScroll}})},
  {id:'relationship',label:t('Vínculo'),icon:'person2',onSelect:()=>navigate(url('relationship'),{state:location.state})},
  ...(data?.relationshipActive?[{id:'cycles',label:'Ciclos do aluno',icon:'calendar',onSelect:()=>navigate('/professional/students/'+studentId+'/periodization',{state:location.state})}]:[]),
 ]
 return <ManagementLayout className="student-workspace" title={data?.displayName||t('Students')} backTo={backTo} backState={{studentsScroll:location.state?.workspaceReturnScroll??location.state?.studentsScroll??0}} action={<ActionMenu label={t('More')} items={menu}/>}>
  {resource.error&&<p role="alert">{t('Could not load data.')}<Button onClick={resource.retry}>{t('Try again')}</Button></p>}
  {!data&&!resource.error&&<p role="status">{t('Loading…')}</p>}
  {data&&<>
   <ProfessionalStudentIdentity data={data} compact action={data.relationshipActive?<AccountPhone userId={studentId} iconOnly/>:undefined}/>
   <StudentHeaderStatus data={data} studentId={studentId} section={section} state={location.state} url={url} relationshipId={relationshipId}/>
   <StudentTabs section={section} state={location.state} url={url}/>
   {section==='summary'&&<ProfessionalStudentOverview detail={data} studentId={studentId} insights={insights} state={location.state} repo={repo} accountId={accountId} relationshipId={relationshipId}/>}
   {section==='training'&&<StudentTraining repo={repo} detail={data} accountId={accountId} relationshipId={relationshipId} onRevoke={data.relationshipActive?item=>confirmSheet({title:t('End prescription?'),message:t('The plan will be unavailable for new workouts. History will be preserved.'),confirmText:t('End prescription'),danger:true,onConfirm:async()=>{if(item.status!=='active'||!resource.isCurrent())return false;await repo.revokeAssignment(item.id);if(resource.isCurrent())setRevision(n=>n+1);return true}}):undefined} versions={params.get('versions')==='1'}/>}
   {section==='evolution'&&<ProfessionalStudentEvolution detail={data} studentId={studentId} insights={insights}/>}
   {section==='history'&&<ProfessionalStudentHistory repo={repo} detail={data} studentId={studentId} insights={insights}/>}
   {section==='notes'&&<ProfessionalStudentNotes repo={repo} detail={data} studentId={studentId} accountId={accountId} relationshipId={relationshipId}/>}
   {section==='relationship'&&<section className="coach-card student-relationship-card"><h2>{t('Vínculo')}</h2>
    <p>{data.relationshipActive?'Este aluno está vinculado a você. Você pode montar e enviar planos, acompanhar os treinos compartilhados e registrar anotações privadas.':'Este vínculo foi encerrado. O histórico e as anotações privadas continuam preservados para consulta.'}</p>
    {data.cycles.map(cycle=><p key={cycle.id}>{t(cycle.status==='active'?'Vínculo ativo':'Vínculo encerrado')} · desde {professionalDate(cycle.accepted_at||cycle.created_at)}{cycle.revoked_at?' até '+professionalDate(cycle.revoked_at):''}</p>)}
    {data.relationshipActive&&<><p className="muted">Ao encerrar, o histórico do aluno e as suas anotações privadas são preservados.</p><Button variant="danger" onClick={()=>confirmSheet({title:t('Encerrar vínculo?'),message:t('Student history will be preserved.'),confirmText:t('Encerrar vínculo'),danger:true,onConfirm:async()=>{const relation=data.cycles.find(c=>c.status==='active');if(!relation||!resource.isCurrent())return false;await repo.revokeRelationship(relation.id);if(resource.isCurrent())setRevision(n=>n+1);return true}})}>{t('Encerrar vínculo')}</Button></>}
   </section>}
  </>}
 </ManagementLayout>
}
function StudentTabs({section,state,url}) {
 const tabs=[['summary','Summary'],['training','Training'],['evolution','Progress'],['history','History'],['notes','Notes']]
 const nav = useManagementNavVisibility(section)
 return <nav ref={nav} className="student-task-grid management-section-nav" data-compact="true" aria-label={t('Student sections')}>
  {tabs.map(([key,label])=>
   <Link key={key} className="student-task-tab" state={state} to={url(key)} aria-current={section===key?'page':undefined}>{t(label)}</Link>)}
 </nav>
}

// Clear header: relationship status, the single canonical plan status and the
// one primary action that follows from it, visible in every tab.
function StudentHeaderStatus({data,studentId,section,state,url,relationshipId}) {
 const plan=deriveProfessionalPlanState({assignments:data.assignments,draft:data.draft,relationshipId})
 const next=professionalPlanNextAction(plan,{relationshipActive:data.relationshipActive,draft:data.draft})
 const status=next.status
 const editor='/professional/students/'+studentId+'/plan'
 // The primary action never points at the tab already open.
 const contextual=section==='training'&&next.target==='training'?{labelKey:'Open plan editor',target:'editor'}:section==='history'&&next.target==='history'?{labelKey:'View plan',target:'training'}:next
 const primaryTo=contextual.target==='review'?editor+'?view=review':contextual.target==='editor'?editor:url(contextual.target)
 const primaryState=contextual.target==='editor'||contextual.target==='review'?{...state,studentPlanReturn:section==='summary'?'summary':'training'}:state
 const title=status.draftTitle||(status.assignment?assignmentLabel(status.assignment):null)
 const showViewPlan=data.relationshipActive&&section!=='training'&&next.key!=='view-sent'&&Boolean(plan.selectedAssignment||plan.latestSentAssignment)
 return <section className="student-header-status coach-card coach-card--accent" data-plan-status={status.key} aria-label={t('Training plan')}>
  <div className="student-header-status-copy">
   <p className="student-header-status-eyebrow"><span className="student-relationship-chip" data-active={data.relationshipActive||undefined}>{data.relationshipActive?t('Vínculo ativo'):t('Vínculo encerrado')+(data.cycles[0]?.revoked_at?' · '+professionalDate(data.cycles[0].revoked_at):'')}</span><span>{status.key==='ended'?t('Training plan'):t(status.labelKey)}</span></p>
   <p className="student-header-status-title" data-empty={!title||undefined}>{title||'Nenhum plano montado ainda.'}</p>
   {status.key==='update-pending'&&status.inUseAssignment&&<small>{t('Plan in use')}: {assignmentLabel(status.inUseAssignment)}</small>}
   {status.detailKey&&<small>{t(status.detailKey)}</small>}
   {data.draftError&&<small role="status">{t('Draft changes have not been checked in this view.')}</small>}
  </div>
  <div className="student-header-status-actions">
   <small>{t('Next action')}</small>
   <Link className="management-button management-button-primary" state={primaryState} to={primaryTo}>{t(contextual.labelKey)}</Link>
   {showViewPlan&&<Link className="management-button" state={state} to={url('training')}>{t('View plan')}</Link>}
  </div>
 </section>
}
function HistoricalPlan({ assignment, repo, onRevoke = undefined, avatarSex = undefined }) {
 const [open,setOpen]=useState(false),[version,setVersion]=useState(null),[error,setError]=useState(false),[retry,setRetry]=useState(0)
 useEffect(()=>{if(!open||version)return;let alive=true;repo.version(assignment.version_id).then(value=>{if(alive){setVersion(value);setError(false)}}).catch(()=>{if(alive)setError(true)});return()=>{alive=false}},[open,version,assignment.version_id,repo,retry])
 return <details className="professional-historical-plan" onToggle={e=>setOpen(e.currentTarget.open)}><summary><strong>{assignmentLabel(assignment)}</strong><span>{professionalDate(assignment.created_at)} {assignment.is_selected?t('Plan in use'):''}</span></summary>
 {open&&onRevoke&&assignment.status==='active'&&<Button variant="danger" onClick={()=>onRevoke(assignment)}>{t('End prescription')}</Button>}
 {open&&(error?<p role="alert">{t('Could not load data.')}<Button onClick={()=>setRetry(n=>n+1)}>{t('Try again')}</Button></p>:version?<ProfessionalPrescription plan={version.weekly_plan} avatarSex={avatarSex}/>:<p role="status">{t('Loading…')}</p>)}</details>
}
function AssignedWeek({ repo, accountId, assignment, avatarSex = undefined }) {
 const id = assignment.version_id
 const version = useProfessionalResource({ accountId, resourceKey: 'assignment:' + assignment.id + ':' + id, load: () => repo.version(id) })
 const [picked, setPicked] = useState(null)
 if (version.error) return <p role="alert">{t('Could not load data.')}<Button onClick={version.retry}>{t('Try again')}</Button></p>
 if (version.status === 'loading') return <p role="status">{t('Loading…')}</p>
 if (!version.data) return <p className="fpp-empty-inline">{t('This plan is unavailable.')}</p>
 const plan = normalizeWeeklyPlan(version.data.weekly_plan)
 const days = [1,2,3,4,5,6,0].filter(day => plan[DAYS[day]])
 if (!days.length) return <p className="fpp-empty-inline">{t('Nenhum treino programado.')}</p>
 const today = new Date().getDay()
 const day = picked ?? (days.includes(today) ? today : days[0])
 const entries = plan[DAYS[day]]
 const title = version.data.workout_titles?.[DAYS[day]]
 return <div className="assigned-week">
  {days.length>1 && <div role="group" aria-label={t('Week schedule')}>
   {days.map(d=><button type="button" key={d} aria-label={t(DAYN[d])} aria-pressed={d===day} onClick={()=>setPicked(d)}>{t(shortDays[d])}</button>)}
  </div>}
  <div aria-live="polite">
   <h3>{title || t(DAYN[day])}</h3>
   <small>{title && t(DAYN[day]) + ' · '}{exCount(entries.length)}</small>
  </div>
  <ProfessionalPrescription key={day} entries={entries} avatarSex={avatarSex}/>
 </div>
}

function TrainingPreview({ repo, accountId, plan, avatarSex = undefined }) {
 const [showSent, setShowSent] = useState(false)
 const current = plan.selectedAssignment
 const sent = plan.latestSentAssignment
 const canCompare = current && sent && sent.version_id !== current.version_id && sent.status === 'active'
 const chosen = !current || (showSent && canCompare) ? sent : current
 if (!chosen?.version_id || chosen.status !== 'active') return null
 return <section className="coach-card student-training-preview">
  {canCompare ? <div role="group" aria-label={t('Training plan')}>
   <Button variant="tinted" aria-pressed={!showSent} onClick={()=>setShowSent(false)}>{t('Plan in use')}</Button>
   <Button variant="tinted" aria-pressed={showSent} onClick={()=>setShowSent(true)}>{t('Sent plan')}</Button>
  </div> : <small>{t(current ? 'Plan in use' : 'Sent plan')}</small>}
  <h2>{assignmentLabel(chosen)}</h2>
  {(!current || canCompare) && <p className="muted">{t(plan.applicationState==='update_pending'?'Update sent; previous version remains in use':'Delivery does not mean application.')}</p>}
  <AssignedWeek key={chosen.version_id} assignment={chosen} repo={repo} accountId={accountId} avatarSex={avatarSex}/>
 </section>
}

function StudentTraining({repo,detail,accountId,relationshipId,versions,onRevoke}) {
 const plan=deriveProfessionalPlanState({assignments:detail.assignments,draft:detail.draft,relationshipId})
 const status=professionalPlanStatus(plan,{relationshipActive:detail.relationshipActive,draft:detail.draft})
 const assignment = plan.selectedAssignment || plan.latestSentAssignment
 const showPreview = detail.relationshipActive && assignment?.version_id && assignment.status==='active'
 return <div className="professional-student-training">
  {detail.draftError&&<p role="alert">{t('Draft changes have not been checked in this view.')}</p>}
  {showPreview ? <TrainingPreview plan={plan} repo={repo} accountId={accountId} avatarSex={detail.profile?.sex}/>
  : <section className="professional-plan-state coach-card" data-plan-status={status.key}>
   <div><h3>{status.key==='ended'?t('Training plan'):t(status.labelKey)}</h3>
   <p data-empty={!(status.draftTitle||status.assignment)||undefined}>{status.draftTitle||(status.assignment?assignmentLabel(status.assignment):'Nenhum plano montado ainda.')}</p></div>
   {status.key==='update-pending'&&status.inUseAssignment&&<small>{t('Plan in use')}: {assignmentLabel(status.inUseAssignment)}</small>}
   {status.detailKey&&<small>{t(status.detailKey)}</small>}
   {detail.relationshipActive&&<small>{t('Delivery does not mean application.')}</small>}
  </section>}
  {detail.assignments?.length > 0 && <details className="student-sent-versions" open={versions}>
   <summary>{t('View sent versions')} ({detail.assignments.length})</summary>
   {detail.assignments.map(item=><HistoricalPlan key={item.id} assignment={item} repo={repo} onRevoke={onRevoke} avatarSex={detail.profile?.sex}/>)}
  </details>}
 </div>
}
