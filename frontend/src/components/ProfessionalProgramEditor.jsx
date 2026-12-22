import { createProfessionalEditorContext, assignProfessionalDay } from '../lib/professional-editor-context.js'
import { openProfessionalWeekDay } from './professional/ProfessionalWeekAssignmentSheet.jsx'
import { useRef, useState } from 'react'
import DraftRecovery from './DraftRecovery.jsx'
import { useFormDraft } from './useFormDraft.js'
import { useStore } from '../store/useStore.js'
import { RoutineEditor } from '../views/RoutineEdit.jsx'
import TrainingPlanWorkspace from './training/TrainingPlanWorkspace.jsx'
import { weeklyPlanToWorkspace, workspaceToWeeklyPlan } from '../lib/training-workspace.js'
import { validateAvailableWeeklyPlan as validateWeeklyPlan } from '../lib/professional-program.js'
import { UNAVAILABLE_EXERCISE_MESSAGE } from '../lib/exercises.js'
import { t } from '../lib/i18n.js'
import { appErrorMessage } from '../lib/app-errors.js'
import { ActionGroup, Button, TextField, TextArea } from './ui.jsx'
import './professional/professional-plan-flow.css'
/** @param {{initialPlan?: object, initialMetadata?: {title?:string, description?:string, objective?:string, workoutTitles?:object}, onCancel?: (...args: any[])=>any, onPublish?: Function, onSaveMetadata?: (...args: any[])=>any, onPublished?: (...args: any[])=>any, draftKey?: string, publicationWarning?: string, publicationDisabled?: boolean}} props */
export default function ProfessionalProgramEditor({ initialPlan = {}, initialMetadata = {}, onPublish, onPublished = undefined, onSaveMetadata = undefined, onCancel = undefined, draftKey = 'professional-model', publicationWarning = '', publicationDisabled = false }) {
 const prefs = useStore(s => s.S)
 const memory=useFormDraft({draftKey,persistModel:true,initialValue:{workspace:weeklyPlanToWorkspace(initialPlan,initialMetadata.workoutTitles),metadata:initialMetadata}})
 const state=memory.draft.workspace,metadata=memory.draft.metadata
 const setState=value=>memory.setDraft(current=>({...current,workspace:typeof value==='function'?value(current.workspace):value}))
 const setMetadata=value=>memory.setDraft(current=>({...current,metadata:value}))
 const [routineId,setRoutineId]=useState(null),[error,setError]=useState(''),[saving,setSaving]=useState(false)
 const saveRequest=useRef(false)
 const context=createProfessionalEditorContext({workspace:state,displayPreferences:prefs})
 const onDay=day=>openProfessionalWeekDay(day,context,id=>update(next=>{next.week=assignProfessionalDay(next,day,id).week}))
 const onRoutineAction=(action,id)=>update(next=>{const routine=next.routines.find(r=>r.id===id);if(action==='duplicate')next.routines.push({...structuredClone(routine),id:crypto.randomUUID(),name:routine.name+' · '+t('Copy')});else{next.routines=next.routines.filter(r=>r.id!==id);for(const day of Object.keys(next.week))if(next.week[day]===id)delete next.week[day]}})
 const update = fn => setState(old => { const next = structuredClone(old); fn(next); return next })
 if (routineId) return <RoutineEditor state={context} onUpdate={update} routineId={routineId} mode="professional" onOpen={setRoutineId} onSave={async () => true} onBack={() => setRoutineId(null)} />
 const save = async () => {
   if(saveRequest.current)return
   setError('')
   const { weeklyPlan, workoutTitles } = workspaceToWeeklyPlan(state)
   const validation = validateWeeklyPlan(weeklyPlan)
   if (!validation.ok) { setError(validation.error === 'weekly-plan-exercise-unavailable' ? t(UNAVAILABLE_EXERCISE_MESSAGE) : 'Adicione exercícios e organize os dias antes de salvar.'); throw new Error(validation.error) }
   saveRequest.current=true;setSaving(true)
   try {const id = await onPublish(weeklyPlan, metadata, workoutTitles, memory.baseMetadata);if(await memory.clearDraft()===false)return false;onPublished?.(id)}
   finally{saveRequest.current=false;setSaving(false)}
 }
 return <div className="training-plan-workspace professional-model-editor"><DraftRecovery memory={memory} disabled={saving}/><fieldset disabled={saving} style={{display:'contents'}}>
   <section className="professional-model-information"><label className="fpp-form-field" htmlFor="model-editor-title"><span>{t('Plan name')}</span><TextField id="model-editor-title" maxLength={160} value={metadata.title || ''} onChange={e => setMetadata({ ...metadata, title: e.target.value })} /></label>
   <details className="professional-model-options"><summary>{t("Mais opções")}</summary><div className="fpp-details-body"><label className="fpp-form-field" htmlFor="model-editor-description"><span>{t("Description")}</span><TextArea id="model-editor-description" value={metadata.description || ''} onChange={e => setMetadata({ ...metadata, description: e.target.value })} /></label>{onSaveMetadata && <ActionGroup><Button onAction={() => onSaveMetadata(metadata)}>{t('Save')}</Button></ActionGroup>}</div></details></section>
   {(error || publicationWarning) && <p role="alert">{error || publicationWarning}</p>}
   <TrainingPlanWorkspace variant="professional" onDay={onDay} onRoutineAction={onRoutineAction} state={context} onOpen={setRoutineId} onAdd={() => { const id = crypto.randomUUID(); update(next => next.routines.push({ id, name: `Treino ${String.fromCharCode(65 + next.routines.length)}`, ex: [] })); setRoutineId(id) }} />
   <ActionGroup className="fpp-editor-actions"><Button disabled={publicationDisabled || !metadata.title?.trim()} onAction={save} onError={cause => setError(current => current || appErrorMessage(cause,'Não foi possível salvar o modelo.'))} variant="primary">{t('Publish template')}</Button><Button disabled={memory.persistenceBusy} onAction={memory.retryPersistence}>{t('Save draft on this device')}</Button><Button variant="ghost" onAction={async()=>{if(!await memory.confirmDiscard())return false;onCancel?.();return true}}>{t("Cancelar")}</Button></ActionGroup>
 </fieldset></div>
}
