import { useMemo, useState, useEffect } from 'react'
import { useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { useProfessionalResource } from '../features/professional/hooks/useProfessionalResource.js'
import { useProfessionalInsights } from '../lib/use-professional-insights.js'
import { deriveProfessionalPlanState } from '../lib/professional-plan-state.js'
import { PROFESSIONAL_STUDENT_SECTIONS, professionalBackLocation, professionalReturnState, professionalStudentSectionLocation } from '../lib/professional-workspace-navigation.js'
import { t } from '../lib/i18n.js'
import { professionalDate } from '../lib/professional-ux.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import ProfessionalStudentIdentity from '../components/ProfessionalStudentIdentity.jsx'
import ProfessionalStudentOverview from '../components/professional/student/ProfessionalStudentOverview.jsx'
import ProfessionalStudentEvolution from '../components/professional/student/ProfessionalStudentEvolution.jsx'
import ProfessionalStudentHistory from '../components/professional/student/ProfessionalStudentHistory.jsx'
import ProfessionalStudentNotes from '../components/professional/student/ProfessionalStudentNotes.jsx'
import ProfessionalStudentCycle from '../components/professional/student/ProfessionalStudentCycle.jsx'
import { ProfessionalPrescription } from '../components/ProfessionalPrescription.jsx'
import { Button, ActionMenu } from '../components/ui.jsx'
import Link from '../components/ManagementLink.jsx'
import AccountPhone from '../components/AccountPhone.jsx'
import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import { confirmSheet } from '../sheets.jsx'
export default function ProfessionalStudentPage() {
 const {studentId}=useParams(),{user}=useAuth()
 return <StudentWorkspace key={user?.id+':'+studentId} studentId={studentId} accountId={user?.id}/>
}
function StudentWorkspace({studentId,accountId}) {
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
 const state=professionalReturnState(location),backTo=professionalBackLocation(location.state)
 const url=value=>professionalStudentSectionLocation(studentId,value,location.search)
 const menu=[{id:'switch',label:t('Switch student'),icon:'person2',to:backTo},{id:'notes',label:t('Private notes'),icon:'clipboard',to:url('notes')},{id:'relationship',label:t('Vínculo'),icon:'person2',to:url('relationship')}]
 return <ManagementLayout title={data?.displayName||t('Students')} backTo={backTo} backState={{studentsScroll:location.state?.workspaceReturnScroll??location.state?.studentsScroll??0}} action={<ActionMenu label={t('More')} items={menu}/>}>
  {resource.error&&<p role="alert">{t('Could not load data.')}<Button onClick={resource.retry}>{t('Try again')}</Button></p>}
  {!data&&!resource.error&&<p role="status">{t('Loading…')}</p>}
  {data&&<>
   <ProfessionalStudentIdentity data={data} action={data.relationshipActive?<AccountPhone userId={studentId} iconOnly/>:undefined}/>
   <div className="professional-student-tools"><Link state={state} to={url('notes')}>{t('Private notes')} · {t('New private note')}</Link><Link state={location.state} to={backTo}>{t('Switch student')}</Link></div>
   <nav className="management-section-nav fpp-scroll-tabs professional-local-sections" aria-label={t('Student sections')}>{PROFESSIONAL_STUDENT_SECTIONS.map(([value,label])=><Link key={value} state={location.state} to={url(value)} aria-current={section===value?'page':undefined}>{t(label)}</Link>)}</nav>
   {!data.relationshipActive&&<p className="fpp-inline-notice" role="status">{t('Vínculo encerrado')} · {professionalDate(data.cycles[0]?.revoked_at)}</p>}
   {section==='summary'&&<ProfessionalStudentOverview detail={data} studentId={studentId} insights={insights} state={state}/>}
   {section==='training'&&<StudentTraining repo={repo} detail={data} accountId={accountId} studentId={studentId} relationshipId={relationshipId} state={state} onRevoke={data.relationshipActive?item=>confirmSheet({title:t('End prescription?'),message:t('The plan will be unavailable for new workouts. History will be preserved.'),confirmText:t('End prescription'),danger:true,onConfirm:async()=>{if(item.status!=='active'||!resource.isCurrent())return false;await repo.revokeAssignment(item.id);if(resource.isCurrent())setRevision(n=>n+1);return true}}):undefined} versions={params.get('versions')==='1'}/>}
   {section==='evolution'&&<ProfessionalStudentEvolution detail={data} studentId={studentId} insights={insights}/>}
   {section==='history'&&<ProfessionalStudentHistory repo={repo} detail={data} studentId={studentId} insights={insights}/>}
   {section==='notes'&&<ProfessionalStudentNotes repo={repo} detail={data} studentId={studentId} accountId={accountId} relationshipId={relationshipId}/>}
   {section==='relationship'&&<section><h2>{t('Vínculo')}</h2>{data.cycles.map(cycle=><p key={cycle.id}>{t(cycle.status==='active'?'Vínculo ativo':'Vínculo encerrado')} · {professionalDate(cycle.accepted_at||cycle.created_at)}{cycle.revoked_at?' → '+professionalDate(cycle.revoked_at):''}</p>)}
    {data.relationshipActive&&<Button variant="danger" onClick={()=>confirmSheet({title:t('Encerrar vínculo?'),message:t('Student history will be preserved.'),confirmText:t('Encerrar vínculo'),danger:true,onConfirm:async()=>{const relation=data.cycles.find(c=>c.status==='active');if(!relation||!resource.isCurrent())return false;await repo.revokeRelationship(relation.id);if(resource.isCurrent())setRevision(n=>n+1);return true}})}>{t('Encerrar vínculo')}</Button>}
   </section>}
  </>}
 </ManagementLayout>
}
function HistoricalPlan({ assignment, repo, onRevoke = undefined }) {
 const [open,setOpen]=useState(false),[version,setVersion]=useState(null),[error,setError]=useState(false),[retry,setRetry]=useState(0)
 useEffect(()=>{if(!open||version)return;let alive=true;repo.version(assignment.version_id).then(value=>{if(alive){setVersion(value);setError(false)}}).catch(()=>{if(alive)setError(true)});return()=>{alive=false}},[open,version,assignment.version_id,repo,retry])
 return <details className="professional-historical-plan" onToggle={e=>setOpen(e.currentTarget.open)}><summary><strong>{assignment.program_title} · v{assignment.version_number}</strong><span>{professionalDate(assignment.created_at)} {assignment.is_selected?t('Plan in use'):''}</span></summary>
 {open&&onRevoke&&assignment.status==='active'&&<Button variant="danger" onClick={()=>onRevoke(assignment)}>{t('End prescription')}</Button>}
 {open&&(error?<p role="alert">{t('Could not load data.')}<Button onClick={()=>setRetry(n=>n+1)}>{t('Try again')}</Button></p>:version?<ProfessionalPrescription plan={version.weekly_plan}/>:<p role="status">{t('Loading…')}</p>)}</details>
}
function StudentTraining({repo,detail,accountId,studentId,relationshipId,state,versions,onRevoke}) {
 const draft=useProfessionalResource({accountId:detail.relationshipActive?accountId:null,resourceKey:'draft:'+studentId+':'+relationshipId,load:()=>repo.studentPlanDraft(studentId)})
 const plan=deriveProfessionalPlanState({assignments:detail.assignments,draft:draft.data,relationshipId})
 return <div className="professional-student-training">
  <section className="professional-plan-state"><h2>{t('Plan in use')}</h2><p className="student-active-plan-status">{plan.selectedAssignment?plan.selectedAssignment.program_title+(plan.selectedAssignment.version_number!=null?' · v'+plan.selectedAssignment.version_number:''):t('Use of this professional plan is not confirmed')}</p>
   <h3>{t('Sent plan')}</h3><p>{plan.latestSentAssignment?plan.latestSentAssignment.program_title+(plan.latestSentAssignment.version_number!=null?' · v'+plan.latestSentAssignment.version_number:''):t('Not recorded')}</p>
   <p>{t(plan.applicationState==='update_pending'?'Update sent; previous version remains in use':'Delivery does not mean application.')}</p>
   <h3>{t('Draft')}</h3>{draft.error?<p role="alert">{t('Could not load data.')}<Button onClick={draft.retry}>{t('Try again')}</Button></p>:<p>{t(plan.hasUnsentChanges?'Unsent changes':draft.data?'Draft saved':'No draft loaded')}</p>}
   {detail.relationshipActive&&<Link className="management-button management-button-primary" state={state} to={'/professional/students/'+studentId+'/plan'}>{t(draft.data?'Continue draft':'Create plan')}</Link>}
  </section>
  {detail.relationshipActive&&<ProfessionalStudentCycle studentId={studentId}/>}
  <section><h2>{t('Previous versions')}</h2><Link state={state} to={professionalStudentSectionLocation(studentId,'training')+'&versions=1'}>{t('View sent versions')}</Link>{versions&&detail.assignments?.map(item=><HistoricalPlan key={item.id} assignment={item} repo={repo} onRevoke={onRevoke}/>)}</section>
 </div>
}
