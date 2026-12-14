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
/** @param {{initialPlan?: object, initialMetadata?: {title?:string, description?:string, objective?:string, workoutTitles?:object}, onCancel?: (...args: any[])=>any, onPublish?: Function, onSaveMetadata?: (...args: any[])=>any, onPublished?: (...args: any[])=>any, draftKey?: string, publicationWarning?: string, publicationDisabled?: boolean}} props */
export default function ProfessionalProgramEditor({ initialPlan = {}, initialMetadata = {}, onPublish, onPublished = undefined, onSaveMetadata = undefined, onCancel = undefined, draftKey = 'professional-model', publicationWarning = '', publicationDisabled = false }) {
 const prefs = useStore(s => s.S)
 const memory=useFormDraft({draftKey,persistModel:true,initialValue:{workspace:weeklyPlanToWorkspace(initialPlan,initialMetadata.workoutTitles),metadata:initialMetadata}})
 const state=memory.draft.workspace,metadata=memory.draft.metadata
 const setState=value=>memory.setDraft(current=>({...current,workspace:typeof value==='function'?value(current.workspace):value}))
 const setMetadata=value=>memory.setDraft(current=>({...current,metadata:value}))
 const [routineId,setRoutineId]=useState(null),[error,setError]=useState(''),[saving,setSaving]=useState(false)
 const saveRequest=useRef(false)
 const update = fn => setState(old => { const next = structuredClone(old); fn(next); return next })
 if (routineId) return <RoutineEditor state={{ ...prefs, ...state }} onUpdate={update} routineId={routineId} mode="professional" onOpen={setRoutineId} onSave={async () => true} onBack={() => setRoutineId(null)} />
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
 return <div className="training-plan-workspace"><DraftRecovery memory={memory} disabled={saving}/><fieldset disabled={saving} style={{display:'contents'}}>
   <label className="fpp-form-field" htmlFor="model-editor-title"><span>Nome do modelo</span><TextField id="model-editor-title" value={metadata.title || ''} onChange={e => setMetadata({ ...metadata, title: e.target.value })} /></label>
   <details className="card"><summary>{t("Mais opções")}</summary><div className="fpp-details-body"><label className="fpp-form-field" htmlFor="model-editor-description"><span>{t("Description")}</span><TextArea id="model-editor-description" value={metadata.description || ''} onChange={e => setMetadata({ ...metadata, description: e.target.value })} /></label>{onSaveMetadata && <ActionGroup><Button onAction={() => onSaveMetadata(metadata)}>Salvar informações</Button></ActionGroup>}</div></details>
   {(error || publicationWarning) && <p role="alert">{error || publicationWarning}</p>}
   <TrainingPlanWorkspace state={{ ...prefs, ...state }} onOpen={setRoutineId} onAdd={() => { const id = crypto.randomUUID(); update(next => next.routines.push({ id, name: `Treino ${String.fromCharCode(65 + next.routines.length)}`, ex: [] })); setRoutineId(id) }} />
   <ActionGroup layout="equal" className="fpp-editor-actions"><Button disabled={publicationDisabled} onAction={save} onError={cause => setError(current => current || appErrorMessage(cause,'Não foi possível salvar o modelo.'))} variant="primary">Salvar modelo</Button><Button onAction={async()=>{if(!await memory.confirmDiscard())return false;onCancel?.();return true}}>{t("Cancelar")}</Button></ActionGroup>
 </fieldset></div>
}
