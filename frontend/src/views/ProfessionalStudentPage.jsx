import { useMemo, useState, useEffect } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { useProfessionalResource } from '../features/professional/hooks/useProfessionalResource.js'
import { useProfessionalInsights } from '../lib/use-professional-insights.js'
import { assignmentLabel, deriveProfessionalPlanState } from '../lib/professional-plan-state.js'
import { professionalBackLocation, professionalStudentSectionLocation } from '../lib/professional-workspace-navigation.js'
import { t } from '../lib/i18n.js'
import { professionalDate } from '../lib/professional-ux.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import ProfessionalStudentIdentity from '../components/ProfessionalStudentIdentity.jsx'
import ProfessionalStudentOverview from '../components/professional/student/ProfessionalStudentOverview.jsx'
import ProfessionalStudentEvolution from '../components/professional/student/ProfessionalStudentEvolution.jsx'
import ProfessionalStudentHistory from '../components/professional/student/ProfessionalStudentHistory.jsx'
import ProfessionalStudentNotes from '../components/professional/student/ProfessionalStudentNotes.jsx'
import ProfessionalStudentCycle from '../components/professional/student/ProfessionalStudentCycle.jsx'
import { DAYS, normalizeWeeklyPlan } from '../lib/professional-program.js'
import { DAYN, DAYS as shortDays, exCount } from '../lib/format.js'
import { ProfessionalPrescription } from '../components/ProfessionalPrescription.jsx'
import Icon from '../components/Icon.jsx'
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
  return {...detail,cycles,relationshipActive}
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
  {id:'notes',label:t('Private notes'),icon:'clipboard',onSelect:()=>navigate(url('notes'),{state:location.state})},
  {id:'relationship',label:t('Vínculo'),icon:'person2',onSelect:()=>navigate(url('relationship'),{state:location.state})},
 ]
 return <ManagementLayout className="student-workspace" title={data?.displayName||t('Students')} backTo={backTo} backState={{studentsScroll:location.state?.workspaceReturnScroll??location.state?.studentsScroll??0}} action={<ActionMenu label={t('More')} items={menu}/>}>
  {resource.error&&<p role="alert">{t('Could not load data.')}<Button onClick={resource.retry}>{t('Try again')}</Button></p>}
  {!data&&!resource.error&&<p role="status">{t('Loading…')}</p>}
  {data&&<>
   <ProfessionalStudentIdentity data={data} compact action={data.relationshipActive?<AccountPhone userId={studentId} iconOnly/>:undefined}/>
   {section!=='summary'&&<StudentTasks section={section} active={data.relationshipActive} studentId={studentId} state={location.state} url={url}/>}
   {!data.relationshipActive&&<p className="fpp-inline-notice" role="status">{t('Vínculo encerrado')} · {professionalDate(data.cycles[0]?.revoked_at)}</p>}
   {section==='summary'&&<ProfessionalStudentOverview detail={data} studentId={studentId} insights={insights} state={location.state}>
    <StudentTasks section={section} active={data.relationshipActive} studentId={studentId} state={location.state} url={url}/>
   </ProfessionalStudentOverview>}
   {section==='training'&&<StudentTraining repo={repo} detail={data} accountId={accountId} studentId={studentId} relationshipId={relationshipId} state={location.state} onRevoke={data.relationshipActive?item=>confirmSheet({title:t('End prescription?'),message:t('The plan will be unavailable for new workouts. History will be preserved.'),confirmText:t('End prescription'),danger:true,onConfirm:async()=>{if(item.status!=='active'||!resource.isCurrent())return false;await repo.revokeAssignment(item.id);if(resource.isCurrent())setRevision(n=>n+1);return true}}):undefined} versions={params.get('versions')==='1'}/>}
   {section==='evolution'&&<ProfessionalStudentEvolution detail={data} studentId={studentId} insights={insights}/>}
   {section==='history'&&<ProfessionalStudentHistory repo={repo} detail={data} studentId={studentId} insights={insights}/>}
   {section==='notes'&&<ProfessionalStudentNotes repo={repo} detail={data} studentId={studentId} accountId={accountId} relationshipId={relationshipId}/>}
   {section==='relationship'&&<section className="coach-card student-relationship-card"><h2>{t('Vínculo')}</h2>{data.cycles.map(cycle=><p key={cycle.id}>{t(cycle.status==='active'?'Vínculo ativo':'Vínculo encerrado')} · {professionalDate(cycle.accepted_at||cycle.created_at)}{cycle.revoked_at?' → '+professionalDate(cycle.revoked_at):''}</p>)}
    {data.relationshipActive&&<Button variant="danger" onClick={()=>confirmSheet({title:t('Encerrar vínculo?'),message:t('Student history will be preserved.'),confirmText:t('Encerrar vínculo'),danger:true,onConfirm:async()=>{const relation=data.cycles.find(c=>c.status==='active');if(!relation||!resource.isCurrent())return false;await repo.revokeRelationship(relation.id);if(resource.isCurrent())setRevision(n=>n+1);return true}})}>{t('Encerrar vínculo')}</Button>}
   </section>}
  </>}
 </ManagementLayout>
}
function StudentTasks({section,active,studentId,state,url}) {
 const tasks=[['summary','Overview','house'],['training','Training','dumbbell'],['evolution','Progress','chart'],['history','History','history'],['notes','Private notes','clipboard'],['relationship','Vínculo','person2'],...(active?[['cycles','Training cycles','calendar']]:[])]
 const nav = useManagementNavVisibility(section)
 const compact = section !== 'summary'
 return <nav ref={nav} className={compact ? 'student-task-grid management-section-nav' : 'student-task-grid'} data-compact={compact || undefined} aria-label={t('Student sections')}>
  {tasks.filter(([key])=>compact || key!=='summary').map(([key,label,icon])=>
   <Link key={key} className={compact ? 'student-task-tab' : 'coach-card student-task-card'}
    state={state} to={key==='cycles'?'/professional/students/'+studentId+'/periodization':url(key)}
    aria-current={section===key?'page':undefined}>
    {compact ? t(label) : <><span className="coach-icon"><Icon name={icon}/></span><strong>{t(label)}</strong><Icon name="chevronRight" className="student-task-open"/></>}
   </Link>)}
 </nav>
}

function HistoricalPlan({ assignment, repo, onRevoke = undefined }) {
 const [open,setOpen]=useState(false),[version,setVersion]=useState(null),[error,setError]=useState(false),[retry,setRetry]=useState(0)
 useEffect(()=>{if(!open||version)return;let alive=true;repo.version(assignment.version_id).then(value=>{if(alive){setVersion(value);setError(false)}}).catch(()=>{if(alive)setError(true)});return()=>{alive=false}},[open,version,assignment.version_id,repo,retry])
 return <details className="professional-historical-plan" onToggle={e=>setOpen(e.currentTarget.open)}><summary><strong>{assignmentLabel(assignment)}</strong><span>{professionalDate(assignment.created_at)} {assignment.is_selected?t('Plan in use'):''}</span></summary>
 {open&&onRevoke&&assignment.status==='active'&&<Button variant="danger" onClick={()=>onRevoke(assignment)}>{t('End prescription')}</Button>}
 {open&&(error?<p role="alert">{t('Could not load data.')}<Button onClick={()=>setRetry(n=>n+1)}>{t('Try again')}</Button></p>:version?<ProfessionalPrescription plan={version.weekly_plan}/>:<p role="status">{t('Loading…')}</p>)}</details>
}
function AssignedWeek({ repo, accountId, assignment }) {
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
  <ProfessionalPrescription key={day} entries={entries}/>
 </div>
}

function TrainingPreview({ repo, accountId, plan }) {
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
  <AssignedWeek key={chosen.version_id} assignment={chosen} repo={repo} accountId={accountId}/>
 </section>
}

function StudentTraining({repo,detail,accountId,studentId,relationshipId,state,versions,onRevoke}) {
 const draft=useProfessionalResource({accountId:detail.relationshipActive?accountId:null,resourceKey:'draft:'+studentId+':'+relationshipId,load:()=>repo.studentPlanDraft(studentId)})
 const plan=deriveProfessionalPlanState({assignments:detail.assignments,draft:draft.data,relationshipId})
 const assignment = plan.selectedAssignment || plan.latestSentAssignment
 const showPreview = detail.relationshipActive && assignment?.version_id && assignment.status==='active'
 return <div className="professional-student-training">
  {showPreview && <TrainingPreview plan={plan} repo={repo} accountId={accountId}/>}
  {detail.relationshipActive && <section className="student-draft coach-card coach-card--accent">
   <h2>{t('Training plan')}</h2>
   {draft.error ? <p role="alert">{t('Could not load data.')}<Button onClick={draft.retry}>{t('Try again')}</Button></p>
    : draft.status==='loading' ? <p role="status">{t('Loading…')}</p> : <>
      {draft.data && <p><strong>{draft.data.title}</strong><small>{t(plan.hasUnsentChanges?'Unsent changes':'Draft saved')}</small></p>}
      <Link className="management-button management-button-primary" state={{...state,studentPlanReturn:'training'}} to={'/professional/students/'+studentId+'/plan'}><Icon name={draft.data?'pencil':'plus'}/>{t(draft.data?'Continue draft':'Create plan')}</Link>
    </>}
  </section>}
  {!showPreview && <section className="professional-plan-state coach-card">
   <div><h3>{t('Plan in use')}</h3><p data-empty={!plan.selectedAssignment || undefined}>{plan.selectedAssignment?assignmentLabel(plan.selectedAssignment):t('Use of this professional plan is not confirmed')}</p></div>
   <div><h3>{t('Sent plan')}</h3><p data-empty={!plan.latestSentAssignment || undefined}>{plan.latestSentAssignment?assignmentLabel(plan.latestSentAssignment):t('Not recorded')}</p></div>
   {plan.latestSentAssignment && plan.selectedAssignment?.id !== plan.latestSentAssignment.id && <small>{t(plan.applicationState==='update_pending'?'Update sent; previous version remains in use':'Delivery does not mean application.')}</small>}
  </section>}
  {detail.assignments?.length > 0 && <details className="student-sent-versions" open={versions}>
   <summary>{t('View sent versions')} ({detail.assignments.length})</summary>
   {detail.assignments.map(item=><HistoricalPlan key={item.id} assignment={item} repo={repo} onRevoke={onRevoke}/>)}
  </details>}
  {detail.relationshipActive&&<ProfessionalStudentCycle studentId={studentId}/>}
 </div>
}
