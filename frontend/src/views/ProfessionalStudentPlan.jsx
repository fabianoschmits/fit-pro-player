import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { canWriteActiveSession } from '../lib/active-session-writer.js'
import { storageKeyForScope } from '../lib/local-state-scope.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { useProfessionalResource } from '../features/professional/hooks/useProfessionalResource.js'
import { createProfessionalEditorContext, assignProfessionalDay, professionalDeliveryWorkspace } from '../lib/professional-editor-context.js'
import { assignmentLabel, deriveProfessionalPlanState } from '../lib/professional-plan-state.js'
import './student-workspace.css'
import './professional-student-plan-cards.css'
import Icon from '../components/Icon.jsx'
import { professionalBackLocation, professionalStudentSectionLocation } from '../lib/professional-workspace-navigation.js'
import { weeklyPlanToWorkspace, workspaceToWeeklyPlan } from '../lib/training-workspace.js'
import { validateAvailableWeeklyPlan } from '../lib/professional-program.js'
import { t, dateLocale } from '../lib/i18n.js'
import { useFormDraft } from '../components/useFormDraft.js'
import DraftRecovery from '../components/DraftRecovery.jsx'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { Button, TextField, ActionGroup } from '../components/ui.jsx'
import TrainingPlanWorkspace from '../components/training/TrainingPlanWorkspace.jsx'
import ProfessionalWorkoutDuration from '../components/ProfessionalWorkoutDuration.jsx'
import ProfessionalProgramSourcePicker from '../components/professional/ProfessionalProgramSourcePicker.jsx'
import ProfessionalPlanReview from '../components/professional/ProfessionalPlanReview.jsx'
import { openProfessionalWeekDay } from '../components/professional/ProfessionalWeekAssignmentSheet.jsx'
import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import { confirmSheet } from '../sheets.jsx'
import { RoutineEditor } from './RoutineEdit.jsx'
export default function ProfessionalStudentPlan() {
 const {studentId,routineId}=useParams(),{user}=useAuth()
 return <PlanLoader key={user?.id+':'+studentId} studentId={studentId} routineId={routineId} accountId={user?.id}/>
}
function PlanLoader({studentId,routineId,accountId}) {
 const repo=useMemo(()=>createProfessionalWorkflowRepository({client:getBrowserSupabaseClient()}),[]),[revision,setRevision]=useState(0)
 const resource=useProfessionalResource({accountId,resourceKey:'plan:'+studentId+':'+revision,load:async()=>{
  const cycles=await repo.relationshipCycles(studentId),relationship=cycles.find(c=>c.status==='active')
  if(!relationship)throw new Error('active-relationship-required')
  const [student,draft]=await Promise.all([repo.clientDetail(studentId),repo.studentPlanDraft(studentId)])
  if(!student||draft&&draft.relationship_id!==relationship.id)throw new Error('relationship-scope')
  return {student,draft,relationship}
 }})
 useRelationshipRefresh(()=>setRevision(n=>n+1))
 if(!resource.data)return <ManagementLayout title={t('Training plan')} backTo={'/professional/students/'+studentId+'?section=training'}>{resource.error?<p role="alert">{t('Active relationship required. Reopen the student workspace.')}<Button onClick={resource.retry}>{t('Try again')}</Button></p>:<p role="status">{t('Loading…')}</p>}</ManagementLayout>
 return <StudentPlan key={accountId+':'+studentId+':'+resource.data.relationship.id} {...resource.data} repo={repo} accountId={accountId} studentId={studentId} routineId={routineId} onRefresh={resource.retry}/>
}
function StudentPlan({studentId,routineId,student,draft:remoteDraft,relationship,repo,onRefresh,accountId}) {
 const nav=useNavigate(),location=useLocation(),[params,setParams]=useSearchParams(),displayUnit=useStore(s=>s.S.displayUnit)
 const initialValue={saved:remoteDraft,title:remoteDraft?.title||t('Training plan'),workspace:remoteDraft?.workspace||null}
 const memory=useFormDraft({draftKey:'student-plan:'+studentId+':'+relationship.id,initialValue,legacyDraftKey:'student-plan:'+studentId,canRecoverLegacy:value=>value?.saved?.relationship_id===relationship.id})
 const cached=memory.draft,draft=cached.saved,state=cached.workspace,title=cached.title,dirty=memory.dirty
 const context=createProfessionalEditorContext({workspace:state||{},displayPreferences:{displayUnit},studentProfile:student.profile||{}})
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[source,setSource]=useState(null),[previous,setPrevious]=useState(null)
 const alive=useRef(true),pending=useRef(false),templateAttempt=useRef(null),canvas=useRef(null)
 const base='/professional/students/'+studentId+'/plan'
 const plan=deriveProfessionalPlanState({assignments:student.assignments,draft,dirty,relationshipId:relationship.id})
 const reconciliation=useRef(null);reconciliation.current={dirty,draft,memory,initialValue}
 useEffect(()=>{
  const current=reconciliation.current
  if(!current.dirty && (current.draft?.revision!==remoteDraft?.revision || current.draft?.relationship_id!==remoteDraft?.relationship_id)){current.memory.setDraft(current.initialValue);current.memory.clearDraft()}
 },[remoteDraft])
 const seenRemote=useRef(remoteDraft),serverRevision=useRef(remoteDraft?.revision??0)
 if(seenRemote.current!==remoteDraft){seenRemote.current=remoteDraft;serverRevision.current=remoteDraft?.revision??0}
 const conflict=Boolean(dirty&&draft&&(draft.relationship_id!==relationship.id||draft.revision!==serverRevision.current))
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
 const requireOwner=token=>{const store=useStore.getState();if(!alive.current||!store.isScopeCurrent(token)||token.scope.kind!=='account'||token.scope.userId!==accountId||useUI.getState().sessionReadOnly||!canWriteActiveSession(storageKeyForScope(token.scope)))throw new Error('account-scope')}
 const setWorkspace=value=>memory.setDraft(old=>({...old,workspace:typeof value==='function'?value(old.workspace):value}))
 const update=fn=>setWorkspace(old=>{const next=structuredClone(old);fn(next);return next})
 const acceptSource=value=>{memory.setDraft(old=>({...old,title:value.title||old.title,workspace:value.workspace}));setSource(null)}
 const chooseSource=value=>{if(state&&dirty){confirmSheet({title:t('Replace draft?'),message:t('A copy is used. The source stays unchanged.'),confirmText:t('Replace'),onConfirm:()=>{acceptSource(value);return true}})}else acceptSource(value)}
 const templateCallbacks=useRef(null);templateCallbacks.current={requireOwner,chooseSource}
 const template=params.get('template')
 useEffect(()=>{if(!template||templateAttempt.current===template)return;templateAttempt.current=template;let active=true;const token=useStore.getState().getScopeToken()
  Promise.all([repo.program(template),repo.versions(template)]).then(([item,versions])=>{templateCallbacks.current.requireOwner(token);const version=versions.find(v=>v.published_at);if(!item||item.archived||!version)throw new Error('source-unavailable');if(active)templateCallbacks.current.chooseSource({title:item.title,workspace:weeklyPlanToWorkspace(version.weekly_plan,version.workout_titles)})}).catch(()=>{if(active)setError(t('Could not load data.'))});return()=>{active=false}
 },[template,repo])
 const review=params.get('view')==='review',sentVersionId=plan.latestSentAssignment?.version_id
 useEffect(()=>{if(!review||!sentVersionId)return;let active=true;repo.version(sentVersionId).then(value=>{if(active)setPrevious(value)}).catch(()=>{if(active)setPrevious(null)});return()=>{active=false}},[review,repo,sentVersionId])
 const persist=async token=>{
  requireOwner(token);if(conflict)throw new Error('revision-conflict')
  const value=await repo.savePlanDraft(studentId,title,professionalDeliveryWorkspace(state),draft?.revision||0)
  requireOwner(token);if(value.relationship_id!==relationship.id||!Number.isSafeInteger(value.revision))throw new Error('invalid-draft-response')
  serverRevision.current=value.revision;memory.setDraft({saved:value,title:value.title,workspace:value.workspace});memory.clearDraft();return value
 }
 const perform=async send=>{
  if(pending.current)throw new Error('pending')
  if(!state||!title.trim())throw new Error('invalid-draft')
  if(send&&!validateAvailableWeeklyPlan(workspaceToWeeklyPlan(state).weeklyPlan).ok){setError(t('Add eligible exercises and assign training days before sending.'));throw new Error('invalid-plan')}
  pending.current=true;setBusy(true);setError('');const token=useStore.getState().getScopeToken()
  try{
   requireOwner(token)
   const saved=dirty||!draft?await persist(token):draft
   if(send){requireOwner(token);await repo.sendPlan(studentId,saved.revision);requireOwner(token);memory.setDraft({saved:{...saved,sent_revision:saved.revision},title:saved.title,workspace:saved.workspace});memory.clearDraft()}
   if(send){useUI.getState().toast(t('Plan sent to student'));setParams(old=>{const next=new URLSearchParams(old);next.delete('view');return next},{replace:true,state:location.state});void onRefresh()}
   return saved
  }catch(cause){if(alive.current)setError(t(cause.code==='40001'||cause.message==='revision-conflict'?'The plan changed on another device. Reopen it before saving.':'Could not save or send the plan. Your draft is preserved.'));throw cause}
  finally{pending.current=false;if(alive.current)setBusy(false)}
 }
 const restore=()=>confirmSheet({title:t('Restore last sent version?'),message:t('Replace the current draft changes. The sent plan and history will be preserved.'),confirmText:t('Restaurar'),onConfirm:async()=>{
  if(pending.current)return false;pending.current=true;setBusy(true);const token=useStore.getState().getScopeToken()
  try{requireOwner(token);const current=await repo.studentPlanDraft(studentId);requireOwner(token);if(current?.revision!==draft?.revision||current?.relationship_id!==relationship.id)throw new Error('revision-conflict')
   const sent=deriveProfessionalPlanState({assignments:student.assignments,draft:current,relationshipId:relationship.id}).latestSentAssignment
   if(!sent)throw new Error('missing-version');const version=await repo.version(sent.version_id);requireOwner(token)
   const value=await repo.savePlanDraft(studentId,current.title,weeklyPlanToWorkspace(version.weekly_plan,version.workout_titles),current.revision);requireOwner(token)
   serverRevision.current=value.revision;memory.setDraft({saved:value,title:value.title,workspace:value.workspace});memory.clearDraft();void onRefresh();return true
  }catch{if(alive.current)setError(t('Unable to restore the sent version.'));return false}finally{pending.current=false;if(alive.current)setBusy(false)}
 }})
 const onDay=day=>{const token=useStore.getState().getScopeToken();openProfessionalWeekDay(day,context,id=>{requireOwner(token);update(next=>{next.week=assignProfessionalDay(next,day,id).week})})}
 const onRoutineAction=(action,id)=>{const change=()=>update(next=>{const routine=next.routines.find(r=>r.id===id);if(action==='duplicate')next.routines.push({...structuredClone(routine),id:crypto.randomUUID(),name:routine.name+' · '+t('Copy')});else{next.routines=next.routines.filter(r=>r.id!==id);for(const day of Object.keys(next.week))if(next.week[day]===id)delete next.week[day]}});if(action==='remove')confirmSheet({title:t('Remove routine?'),message:t('Unassigned routines are kept in the draft and are not sent.'),confirmText:t('Remove'),onConfirm:()=>{change();return true}});else change()}
 const goWorkspace=()=>nav(base,{state:location.state})
 const openReview=()=>setParams(old=>{const next=new URLSearchParams(old);next.set('view','review');return next},{state:location.state})
 const jumpTo=selector=>canvas.current?.querySelector(selector)?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 const returnSection=location.state?.studentPlanReturn
 const backTo=returnSection ? professionalStudentSectionLocation(studentId,returnSection==='summary'?'summary':'training') : professionalBackLocation(location.state,professionalStudentSectionLocation(studentId,'training'))
 if(routineId&&state)return <fieldset disabled={busy} className="professional-editor-fieldset"><RoutineEditor mode="professional" studentProfile={student.profile||{}} state={context} onUpdate={update} routineId={routineId} basePath={base} onSave={()=>perform(false)} onBack={goWorkspace}/></fieldset>
 return <ManagementLayout className="student-plan-editor" title={t('Training plan')} subtitle={student.displayName} backTo={review?base:backTo} backState={location.state}>
  {!review && (state || plan.selectedAssignment || plan.latestSentAssignment) && <section className="professional-plan-state coach-card student-plan-status" data-pending={plan.hasUnsentChanges} role="status">
   {state && <p><strong>{t(plan.hasUnsentChanges?'Unsent changes':'Draft saved')}</strong>{draft?.updated_at && !dirty && <time>{new Date(draft.updated_at).toLocaleString(dateLocale(),{dateStyle:'short',timeStyle:'short'})}</time>}</p>}
   {plan.selectedAssignment && <p>{t('Plan in use')} <strong>{assignmentLabel(plan.selectedAssignment)}</strong></p>}
   {plan.latestSentAssignment && plan.latestSentAssignment.id !== plan.selectedAssignment?.id && <p>{t('Sent plan')} <strong>{assignmentLabel(plan.latestSentAssignment)}</strong></p>}
  </section>}
  {error&&<p role="alert">{error}</p>}<DraftRecovery memory={memory} disabled={busy}/>
  {conflict&&<section role="alert"><p>{t('The plan changed on another device. Reopen it before saving.')}</p><Button onClick={()=>{memory.setDraft({...initialValue,recoveryCopy:{title,workspace:state,saved:draft}});memory.clearDraft()}}>{t('Reopen remote draft')}</Button></section>}
  {cached.recoveryCopy&&<Button onClick={()=>{const copy=cached.recoveryCopy;memory.setDraft({...cached,title:copy.title,workspace:copy.workspace,recoveryCopy:null})}}>{t('Recover local edits')}</Button>}
  <fieldset disabled={busy||conflict} className="professional-editor-fieldset">
   {source ? <ProfessionalProgramSourcePicker mode={source} repo={repo} studentDetail={student} onChoose={chooseSource} onCancel={()=>setSource(null)}/> : review&&state?<ProfessionalPlanReview student={student} title={title} workspace={context} previousVersion={previous} onBack={()=>setParams(old=>{const next=new URLSearchParams(old);next.delete('view');return next},{state:location.state})} onSave={()=>perform(false)} onSend={()=>perform(true)} busy={busy}/>:
    !state?<section className="student-plan-start"><header className="student-plan-start-heading"><span className="coach-icon"><Icon name="dumbbell"/></span><h2>{t('Create plan')}</h2></header>
      <div className="coach-grid student-plan-origin-grid">
       <Button appearance="custom" className="coach-card coach-card--accent student-plan-origin" aria-label={t('Choose template')} aria-describedby="student-plan-model-help" onClick={()=>setSource('model')}><span className="coach-icon"><Icon name="clipboard"/></span><span><strong>{t('Choose template')}</strong><small id="student-plan-model-help">{t('A copy is used. The source stays unchanged.')}</small></span><Icon name="chevronRight"/></Button>
       <Button appearance="custom" className="coach-card student-plan-origin" aria-label={t('Start from scratch')} onClick={()=>setWorkspace(weeklyPlanToWorkspace())}><span className="coach-icon"><Icon name="plus"/></span><span><strong>{t('Start from scratch')}</strong><small>{t('New workout')} · {t('Week schedule')}</small></span><Icon name="chevronRight"/></Button>
       {student.assignments?.some(item=>item.version_id) && <Button appearance="custom" className="coach-card student-plan-origin" aria-label={t('Copy previous plan')} onClick={()=>setSource('previous')}><span className="coach-icon"><Icon name="history"/></span><span><strong>{t('Copy previous plan')}</strong><small>{t('View sent versions')}</small></span><Icon name="chevronRight"/></Button>}
      </div>
     </section>:
    <><section className="coach-card student-plan-information"><label htmlFor="student-plan-title">{t('Plan name')}<TextField id="student-plan-title" maxLength={160} value={title} onChange={e=>memory.setDraft(old=>({...old,title:e.target.value}))}/></label></section>
     <nav className="student-plan-jumps" aria-label={t('Training plan')}><Button icon="dumbbell" onClick={()=>jumpTo('.created-workouts')}>{t('Routines')}</Button><Button icon="calendar" onClick={()=>jumpTo('.professional-editable-week')}>{t('Week schedule')}</Button><Button icon="check" disabled={!title.trim()} onClick={openReview}>{t('Review plan')}</Button></nav>
     <section className="coach-card student-plan-canvas" ref={canvas}>
     <TrainingPlanWorkspace variant="professional" state={context} onDay={onDay} onRoutineAction={onRoutineAction} onOpen={id=>nav(base+'/r/'+id,{state:location.state})} onAdd={()=>{const id=crypto.randomUUID();update(next=>next.routines.push({id,name:t('Workout')+' '+String.fromCharCode(65+next.routines.length),ex:[]}));nav(base+'/r/'+id,{state:location.state})}} renderRoutineDetails={routine=><ProfessionalWorkoutDuration compact routine={routine} studentProfile={student.profile||{}} context={context} onApply={ex=>update(next=>{next.routines.find(r=>r.id===routine.id).ex=ex})}/>}/>
     </section>
     <ActionGroup className="student-plan-sources"><Button onClick={()=>setSource('model')}>{t('Choose template')}</Button>{draft?.sent_revision>0&&<Button onClick={restore}>{t('Restore last sent version')}</Button>}</ActionGroup>
     <section className="coach-card coach-card--accent student-plan-delivery"><header><span className="coach-icon"><Icon name="envelope"/></span><h2>{t('Review and send')}</h2></header><p>{t('Delivery does not mean application.')}</p><ActionGroup className="management-plan-actions"><Button onAction={()=>perform(false)} disabled={!title.trim()}>{t('Save draft')}</Button><Button variant="primary" disabled={!title.trim()} onClick={openReview}>{t('Review and send')}</Button></ActionGroup></section>
    </>}
  </fieldset>
 </ManagementLayout>
}
