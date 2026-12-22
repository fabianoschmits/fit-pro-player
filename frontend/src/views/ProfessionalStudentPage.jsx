import { useMemo, useState, useEffect } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { useProfessionalResource } from '../features/professional/hooks/useProfessionalResource.js'
import { useProfessionalInsights } from '../lib/use-professional-insights.js'
import { assignmentLabel, deriveProfessionalPlanState } from '../lib/professional-plan-state.js'
import { PROFESSIONAL_STUDENT_SECTIONS, professionalBackLocation, professionalStudentSectionLocation } from '../lib/professional-workspace-navigation.js'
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
import Icon from '../components/Icon.jsx'
import './student-workspace.css'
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
   <ProfessionalStudentIdentity data={data} compact={section!=='summary'} action={data.relationshipActive?<AccountPhone userId={studentId} iconOnly/>:undefined}/>
   <nav className="management-section-nav fpp-scroll-tabs professional-local-sections" aria-label={t('Student sections')}>{PROFESSIONAL_STUDENT_SECTIONS.map(([value,label])=><Link key={value} state={location.state} to={url(value)} aria-current={section===value?'page':undefined}>{t(label)}</Link>)}</nav>
   {!data.relationshipActive&&<p className="fpp-inline-notice" role="status">{t('Vínculo encerrado')} · {professionalDate(data.cycles[0]?.revoked_at)}</p>}
   {section==='summary'&&<ProfessionalStudentOverview detail={data} studentId={studentId} insights={insights} state={location.state}>
    <div className="professional-student-tools">
     <Link state={location.state} to={url('notes')}><Icon name="clipboard"/>{t('Private notes')}</Link>
     {data.relationshipActive&&<Link state={location.state} to={'/professional/students/'+studentId+'/periodization'}><Icon name="calendar"/>{t('Training cycles')}</Link>}
    </div>
   </ProfessionalStudentOverview>}
   {section==='training'&&<StudentTraining repo={repo} detail={data} accountId={accountId} studentId={studentId} relationshipId={relationshipId} state={location.state} onRevoke={data.relationshipActive?item=>confirmSheet({title:t('End prescription?'),message:t('The plan will be unavailable for new workouts. History will be preserved.'),confirmText:t('End prescription'),danger:true,onConfirm:async()=>{if(item.status!=='active'||!resource.isCurrent())return false;await repo.revokeAssignment(item.id);if(resource.isCurrent())setRevision(n=>n+1);return true}}):undefined} versions={params.get('versions')==='1'}/>}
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
 return <details className="professional-historical-plan" onToggle={e=>setOpen(e.currentTarget.open)}><summary><strong>{assignmentLabel(assignment)}</strong><span>{professionalDate(assignment.created_at)} {assignment.is_selected?t('Plan in use'):''}</span></summary>
 {open&&onRevoke&&assignment.status==='active'&&<Button variant="danger" onClick={()=>onRevoke(assignment)}>{t('End prescription')}</Button>}
 {open&&(error?<p role="alert">{t('Could not load data.')}<Button onClick={()=>setRetry(n=>n+1)}>{t('Try again')}</Button></p>:version?<ProfessionalPrescription plan={version.weekly_plan}/>:<p role="status">{t('Loading…')}</p>)}</details>
}
function StudentTraining({repo,detail,accountId,studentId,relationshipId,state,versions,onRevoke}) {
 const draft=useProfessionalResource({accountId:detail.relationshipActive?accountId:null,resourceKey:'draft:'+studentId+':'+relationshipId,load:()=>repo.studentPlanDraft(studentId)})
 const plan=deriveProfessionalPlanState({assignments:detail.assignments,draft:draft.data,relationshipId})
 return <div className="professional-student-training">
  {detail.relationshipActive && <section className="student-draft">
   <h2>{t('Training plan')}</h2>
   {draft.error ? <p role="alert">{t('Could not load data.')}<Button onClick={draft.retry}>{t('Try again')}</Button></p>
    : draft.status==='loading' ? <p role="status">{t('Loading…')}</p> : <>
      {draft.data && <p><strong>{draft.data.title}</strong><small>{t(plan.hasUnsentChanges?'Unsent changes':'Draft saved')}</small></p>}
      <Link className="management-button management-button-primary" state={{...state,studentPlanReturn:'training'}} to={'/professional/students/'+studentId+'/plan'}><Icon name={draft.data?'pencil':'plus'}/>{t(draft.data?'Continue draft':'Create plan')}</Link>
    </>}
  </section>}
  <section className="professional-plan-state">
   <div><h3>{t('Plan in use')}</h3><p data-empty={!plan.selectedAssignment || undefined}>{plan.selectedAssignment?assignmentLabel(plan.selectedAssignment):t('Use of this professional plan is not confirmed')}</p></div>
   <div><h3>{t('Sent plan')}</h3><p data-empty={!plan.latestSentAssignment || undefined}>{plan.latestSentAssignment?assignmentLabel(plan.latestSentAssignment):t('Not recorded')}</p></div>
   {plan.latestSentAssignment && plan.selectedAssignment?.id !== plan.latestSentAssignment.id && <small>{t(plan.applicationState==='update_pending'?'Update sent; previous version remains in use':'Delivery does not mean application.')}</small>}
  </section>
  {detail.assignments?.length > 0 && <details className="student-sent-versions" open={versions}>
   <summary>{t('View sent versions')} ({detail.assignments.length})</summary>
   {detail.assignments.map(item=><HistoricalPlan key={item.id} assignment={item} repo={repo} onRevoke={onRevoke}/>)}
  </details>}
  {detail.relationshipActive&&<ProfessionalStudentCycle studentId={studentId}/>}
 </div>
}
