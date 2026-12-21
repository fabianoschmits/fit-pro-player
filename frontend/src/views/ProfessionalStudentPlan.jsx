import { appErrorMessage } from '../lib/app-errors.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DraftRecovery from '../components/DraftRecovery.jsx'
import { useFormDraft } from '../components/useFormDraft.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { useStore } from '../store/useStore.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { weeklyPlanToWorkspace, workspaceToWeeklyPlan } from '../lib/training-workspace.js'
import { validateAvailableWeeklyPlan as validateWeeklyPlan } from '../lib/professional-program.js'
import { UNAVAILABLE_EXERCISE_MESSAGE } from '../lib/exercises.js'
import { t,dateLocale } from '../lib/i18n.js'
import { RoutineEditor } from './RoutineEdit.jsx'
import ProfessionalWorkoutDuration from '../components/ProfessionalWorkoutDuration.jsx'
import { getPreferredWorkoutMinutes } from '../lib/workout-duration.js'
import { isValidWorkoutMinutes } from '../lib/profile.js'
import TrainingPlanWorkspace from '../components/training/TrainingPlanWorkspace.jsx'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { ActionGroup, Button, TextField } from '../components/ui.jsx'
import { ManagementPanel } from '../components/ManagementUI.jsx'
import { confirmSheet } from '../sheets.jsx'
export default function ProfessionalStudentPlan() {
 const { studentId, routineId } = useParams(), { user } = useAuth()
 return <StudentPlan key={`${user?.id}:${studentId}`} studentId={studentId} routineId={routineId} />
}
function StudentPlan({ studentId, routineId = undefined }) {
 const nav = useNavigate(), prefs = useStore(s => s.S)
 const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
 const [loading, setLoading] = useState(true)
 const memory=useFormDraft({draftKey:`student-plan:${studentId}`,initialValue:null})
 const cached=memory.draft,dirty=memory.dirty,draft=cached?.saved||null,state=cached?.workspace||null,title=cached?.title??'Plano de treino'
 const setState=value=>memory.setDraft(current=>({...current,workspace:typeof value==='function'?value(current?.workspace):value}))
 const setTitle=value=>memory.setDraft(current=>({...current,title:value}))
 const setDraft=value=>memory.setDraft(current=>({...current,saved:value}))
 const setDirty=value=>{if(!value)memory.clearDraft()}
 const [student,setStudent]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[templates,setTemplates]=useState(null)
 const initialMemory=useRef({cached,memory,dirty})
 const alive = useRef(true), pending = useRef(false)
 const base = `/professional/students/${studentId}/plan`
 useEffect(() => { alive.current = true; Promise.all([repo.studentPlanDraft(studentId), repo.clientDetail(studentId)]).then(([value, person]) => { if (!alive.current) return; setLoading(false); setStudent(person); if(!initialMemory.current.dirty&&value){initialMemory.current.memory.setDraft({saved:value,title:value.title,workspace:value.workspace});initialMemory.current.memory.clearDraft()} }).catch((failure) => { if (alive.current) { setLoading(false); setError(appErrorMessage(failure, 'Não foi possível carregar o plano.')) } }); return () => { alive.current = false } }, [repo, studentId])
 const update = fn => { setState(old => { const next = structuredClone(old); fn(next); return next }); setDirty(true) }
 const save = async () => {
   if (pending.current) throw new Error('pending')
   pending.current = true; setBusy(true); setError('')
   try { const value = await repo.savePlanDraft(studentId, title, state, draft?.revision || 0); if (alive.current) { setDraft(value); setDirty(false) }; return value }
   catch (e) { if (alive.current) setError(e.code === '40001' ? 'O plano mudou em outro dispositivo. Reabra antes de salvar.' : 'Não foi possível salvar o rascunho.'); throw e }
   finally { pending.current = false; if (alive.current) setBusy(false) }
 }
 const send = () => {
   const validation = validateWeeklyPlan(workspaceToWeeklyPlan(state).weeklyPlan)
   if (!validation.ok) { setError(validation.error === 'weekly-plan-exercise-unavailable' ? t(UNAVAILABLE_EXERCISE_MESSAGE) : 'Adicione exercícios e organize os dias antes de enviar.'); return }
   confirmSheet({ title: draft?.sent_revision ? `Atualizar plano enviado para ${student?.displayName || 'aluno'}?` : `Enviar plano para ${student?.displayName || 'aluno'}?`, message: `${state.routines.length} treinos · ${Object.keys(state.week).length} dias na semana. ${draft?.sent_revision ? 'A atualização será enviada ao aluno. O plano atualmente ativo continuará sendo usado até que ele aceite e aplique a nova versão.' : 'O plano será enviado ao aluno e ficará disponível para análise. Ele precisará aceitar e aplicar o plano antes que ele substitua o plano atualmente ativo.'}`, confirmText: draft?.sent_revision ? 'Enviar atualização' : 'Enviar plano', onConfirm: async () => {
     try { const saved = dirty || !draft ? await save() : draft; setBusy(true); await repo.sendPlan(studentId, saved.revision); if (alive.current) {setDraft({ ...saved, sent_revision: saved.revision });setDirty(false)}; return true }
     catch (failure) { if (alive.current) setError(appErrorMessage(failure, 'Não foi possível enviar o plano. Tente novamente.')); return false }
     finally { if (alive.current) setBusy(false) }
   } })
 }
 const restoreSent = () => confirmSheet({title:t('Restore last sent version?'),message:t('Replace the current draft changes. The sent plan and history will be preserved.'),confirmText:t('Restaurar'),onConfirm:async()=>{
   if(pending.current)return false
   pending.current=true;setBusy(true);setError('')
   try {
     const current=await repo.studentPlanDraft(studentId)
     if(!current||current.revision!==draft?.revision)throw Object.assign(new Error('draft-conflict'),{code:'40001'})
     const assignments=await repo.assignments()
     const sent=assignments.filter(item=>item.program_id===current.program_id&&item.student_user_id===studentId&&item.relationship_id===current.relationship_id).sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime())[0]
     if(!sent)throw new Error('sent-version-unavailable')
     const version=await repo.version(sent.version_id)
     if(!version?.weekly_plan)throw new Error('sent-version-unavailable')
     const workspace=weeklyPlanToWorkspace(version.weekly_plan,version.workout_titles)
     const saved=await repo.savePlanDraft(studentId,current.title,workspace,current.revision)
     if(alive.current){memory.setDraft({saved,title:saved.title,workspace:saved.workspace});memory.clearDraft()}
     return true
   }catch(failure){if(alive.current)setError(failure.code==='40001'?t('The plan changed on another device. Reopen it before saving.'):t('Unable to restore the sent version.'));return false}
   finally{pending.current=false;if(alive.current)setBusy(false)}
 }})
 const create = workspace => { setState(workspace || weeklyPlanToWorkspace()); setDirty(true) }
 const chooseTemplate = async item => { try { const versions = await repo.versions(item.id); if (!alive.current) return; const version = versions[0]; if (!version?.weekly_plan) throw new Error('model-without-version'); create(weeklyPlanToWorkspace(version.weekly_plan, version.workout_titles)); setTitle(item.title); setTemplates(null); setError('') } catch (cause) { if (alive.current) setError(appErrorMessage(cause, 'Não foi possível abrir este modelo.')); throw cause } }
 if (routineId && state) return <fieldset disabled={busy} style={{ display: 'contents' }}><RoutineEditor mode="professional" studentProfile={student?.profile || {}} state={{ ...prefs, ...state, onboardingDone: true }} onUpdate={update} routineId={routineId} basePath={base} onSave={save} /></fieldset>
 return <ManagementLayout title="Plano de treino" subtitle={student?.displayName || 'Aluno'} backTo={`/professional/students/${studentId}`}>
   {student && <Button onClick={() => nav(`/professional/students/${studentId}/periodization`)}>{t('Training cycles')}</Button>}
   {student && (isValidWorkoutMinutes(student.profile?.preferredWorkoutMinutes) ? <p className="small dim">Tempo habitual do aluno: {getPreferredWorkoutMinutes(student.profile)} min</p> : <p className="fpp-empty-inline">Tempo habitual do aluno não informado</p>)}
   {error && <p role="alert" className="fpp-inline-notice" data-tone="error">{error}</p>}
   <DraftRecovery memory={memory} disabled={busy}/><fieldset disabled={busy} style={{display:'contents'}}>
   {loading ? <p role="status">Carregando plano…</p> : !student ? (!error && <p className="fpp-empty-inline">Aluno indisponível.</p>) : !state ? (
     <ManagementPanel title="Criar plano" description="Escolha como começar a prescrição deste aluno." className="fpp-panel-flow">
       <ActionGroup layout="equal" role="group" aria-label="Como criar o plano">
         <Button variant="primary" onClick={() => create()}>Criar do zero</Button>
         <Button variant="plain" aria-expanded={Boolean(templates)} aria-controls="professional-plan-template-list" loadingLabel="Carregando modelos…" successLabel="Usar um modelo" errorLabel="Tentar novamente" onAction={async () => {
           if (templates) { setTemplates(null); return }
           try { const page = await repo.programPage({ archived: false }); if (alive.current) { setTemplates(page || { items: [] }); setError('') } }
           catch (cause) { if (alive.current) setError(appErrorMessage(cause, 'Não foi possível carregar os modelos.')); throw cause }
         }}>Usar um modelo</Button>
       </ActionGroup>
       {templates && <section id="professional-plan-template-list" className="fpp-choice-section" aria-label="Modelos disponíveis">
         <div className="fpp-choice-heading"><h3>Escolha um modelo</h3><p>Uma cópia será usada neste aluno. O modelo original será preservado.</p></div>
         {templates.items?.length ? <div className="fpp-choice-list">
           {templates.items.map(item => <Button key={item.id} className="fpp-choice-row" trailingIcon="chevronRight" onAction={() => chooseTemplate(item)}>{item.title}</Button>)}
         </div> : <p className="fpp-empty-inline">Nenhum modelo disponível. Crie um modelo na área profissional ou comece do zero.</p>}
       </section>}
     </ManagementPanel>
   ) : <>
     <label className="fpp-form-field" htmlFor="student-plan-title"><span>Nome do plano</span><TextField id="student-plan-title" maxLength={160} value={title} onChange={e => { setTitle(e.target.value); setDirty(true) }} /></label>
     <div className="card management-plan-status" data-pending={dirty || draft?.sent_revision !== draft?.revision} role="status"><strong>{dirty || draft?.sent_revision !== draft?.revision ? 'Alterações não enviadas' : 'Plano enviado ao aluno'}</strong>{draft && !dirty && <p>Rascunho salvo · {new Date(draft.updated_at).toLocaleString(dateLocale())}</p>}</div>

     <TrainingPlanWorkspace renderRoutineDetails={routine=><ProfessionalWorkoutDuration routine={routine} studentProfile={student.profile||{}} context={{...prefs,...routine}} onApply={busy?undefined:exercises=>update(next=>{const item=next.routines.find(value=>value.id===routine.id);if(item)item.ex=exercises.map(entry=>({...entry}))})}/>} state={{ ...prefs, ...state }} onOpen={id => nav(`${base}/r/${id}`)} onAdd={() => { const id = crypto.randomUUID(); update(next => { next.routines.push({ id, name: `Treino ${String.fromCharCode(65 + next.routines.length)}`, ex: [] }) }); nav(`${base}/r/${id}`) }} />
     {draft?.sent_revision>0&&<Button disabled={busy} onClick={restoreSent}>{t('Restore last sent version')}</Button>}
     <ActionGroup layout="equal" className="management-plan-actions"><Button feedback="persistence" disabled={busy || !title.trim()} onAction={save}>Salvar para depois</Button><Button variant="primary" disabled={busy || !title.trim()} onClick={send}>{draft?.sent_revision ? 'Enviar atualização' : 'Enviar ao aluno'}</Button></ActionGroup>
   </>}
   </fieldset>
 </ManagementLayout>
}
