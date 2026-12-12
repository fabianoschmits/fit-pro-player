import { useMemo, useRef, useState } from 'react'
import { t } from '../../../lib/i18n.js'
import { detectTrainingChanges, orderedCheckinReasons } from '../../../lib/training-checkin.js'
import { CHECKIN_REASON_LABELS, CHECKIN_NOTE_LIMIT } from '../../../lib/training-checkin-data.js'
import { checkinFor, resolveTrainingCheckin, saveTrainingCheckin, useTrainingCheckins } from '../../../lib/training-checkin-state.js'
import { useStore } from '../../../store/useStore.js'
import { Button } from '../../ui.jsx'
import TrainingCheckinReasons from './TrainingCheckinReasons.jsx'
import TrainingCheckinSharing from './TrainingCheckinSharing.jsx'
import '../../../professional-insights.css'
import '../../../training-checkin.css'
const draftKey = (reasons, note, shares) => JSON.stringify({ reasons: [...reasons].sort(), note, shares: shares.map(share => ({ ...share, reasons: [...share.reasons].sort() })).sort((a, b) => a.relationshipId.localeCompare(b.relationshipId)) })
export default function TrainingCheckinSheet({ workoutId, ownerScope, close, onReturn = undefined, initialView = 'response', closeGuard = undefined }) {
 const { records, workouts, scopeKey, syncError, conflicts } = useTrainingCheckins()
 const workout = workouts.find(item => item.id === workoutId), saved = checkinFor(records, workoutId)
 const [view,setView]=useState(initialView)
 const inFlight=useRef(false),retryLocal=useRef(false),token=useRef(useStore.getState().getScopeToken())
 const [saving,setSaving]=useState(false)
 const [selected, setSelected] = useState(saved?.status === 'answered' ? saved.reasons : [])
 const [note, setNote] = useState(saved?.status === 'answered' ? saved.note : '')
 const [shares,setShares]=useState(records[workoutId]?.shares||[]),[sharesChanged,setSharesChanged]=useState(false)
 const [focused, setFocused] = useState(false), [confirmRemoval, setConfirmRemoval] = useState(false), [error, setError] = useState(false)
 const initial = useRef(draftKey(selected, note, shares)), completed = useRef(false)
 if (closeGuard) closeGuard.current = () => {
  if (completed.current) return true
  if (inFlight.current || retryLocal.current) return false
  return initial.current === draftKey(selected, note, shares) || window.confirm(t('Discard') + '?')
 }
 const detection = useMemo(() => detectTrainingChanges(workout), [workout])
 if (!workout || scopeKey !== ownerScope) return null
 const conflict=conflicts[workoutId]
 if(conflict) {
   const decide=async choice=>{try{resolveTrainingCheckin(workoutId,ownerScope,choice);completed.current=true;if(await close())onReturn?.()}catch{setError(true)}}
  const values=record=><><p>{record?.reasons?.map(reason=>t(CHECKIN_REASON_LABELS[reason])).join(', ')||'—'}</p><p>{record?.note||'—'}</p>{record?.status!=='answered'&&<small>{t('No response')}</small>}</>
  return <section className="training-checkin-sheet" data-checkin-conflict>
   <h3>{t('Resolve response conflict')}</h3><p>{t('Choose one response. Keeping your response revokes sharing; share again only after confirmation.')}</p>
   <h4>{t('My response')}</h4>{values(conflict.local??records[workoutId])}
   <h4>{t('Synchronized response')}</h4>{values(conflict.remote)}
   {error&&<p role="alert">{t('Could not save the response. Please try again.')}</p>}
   <Button onClick={()=>decide('local')}>{t('Keep my response')}</Button><Button onClick={()=>decide('remote')}>{t('Use synchronized response')}</Button><Button variant="ghost" onClick={close}>{t('Cancel')}</Button>
  </section>
 }
 const finish = async status => {
  if(inFlight.current||!useStore.getState().isScopeCurrent(token.current))return false
  inFlight.current=true;setSaving(true);setError(false)
  const before=useStore.getState().S
  try {
   if(retryLocal.current) {if(!await useStore.getState().flushPersistence())throw new Error('local-write-failed')}
   else saveTrainingCheckin(workoutId, { status, reasons: selected, note }, ownerScope,sharesChanged?shares.map(s=>({...s,reasons:s.reasons.filter(reason=>selected.includes(reason))})):null)
   if(useStore.getState().isScopeCurrent(token.current)){completed.current=true;if(await close())onReturn?.()}
   return true
  } catch {retryLocal.current=retryLocal.current||useStore.getState().S!==before;setError(true);return false}
  finally{inFlight.current=false;setSaving(false)}
 }
 const defer = async () => {
  if (saved?.status === 'answered') { if (await close()) onReturn?.(); return }
  if (closeGuard && !closeGuard.current()) return
  return finish('dismissed')
 }
 if(view==='privacy') return <section className="training-checkin-sheet">
  <h3>{t('Privacy')}</h3><p>{t('Your note remains private. Only explicitly selected reasons are shared with the chosen professional.')}</p>
  <TrainingCheckinSharing ownerScope={ownerScope} selected={selected} shares={shares} onChange={value=>{setShares(value);setSharesChanged(true)}}/>
  <Button variant="primary" onClick={()=>setView('response')}>{t('Done')}</Button>
 </section>
 const description = !detection.eligible || detection.changes.completedSets === detection.changes.plannedSets ? t('You changed the planned exercises.')
  : detection.changes.addedSets > 0 ? t('You completed more sets than planned.') : t('You completed {0} of {1} planned sets.', detection.changes.completedSets, detection.changes.plannedSets)
 return <form className="training-checkin-sheet" data-training-checkin onSubmit={event => { event.preventDefault(); void finish('answered') }}>
  <h3>{t('How was your workout?')}</h3>
  {detection.eligible && detection.triggers.length > 0 && <><p>{description}</p><div className="training-checkin-totals"><span>{t('Planned')}<strong>{detection.changes.plannedSets}</strong></span><span>{t('Realizado')}<strong>{detection.changes.completedSets}</strong></span></div></>}
  <fieldset disabled={saving||retryLocal.current} className="training-checkin-edit-fields"><TrainingCheckinReasons reasons={orderedCheckinReasons(detection, workout.comparison?.flexApplied)} selected={selected} onToggle={reason => setSelected(value => value.includes(reason) ? value.filter(item => item !== reason) : [...value, reason])} />
  {selected.includes('pain_or_discomfort') && <p className="training-checkin-notice" role="status">{t('Respect your limits. If discomfort persists, consider seeking professional guidance.')}</p>}
  <label className="training-checkin-note">{t('Add an optional note')}<textarea maxLength={CHECKIN_NOTE_LIMIT} rows={3} value={note} onChange={event => setNote(event.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} /></label>
  <small className="dim training-checkin-counter" style={{visibility:focused?'visible':'hidden'}} aria-hidden={!focused}>{new Intl.NumberFormat().format(note.length)} / {CHECKIN_NOTE_LIMIT}</small>
   <button type="button" className="lrow tap training-checkin-privacy-row" onClick={()=>setView('privacy')}><span className="lrow-m">{t('Privacy')}</span><span className="training-checkin-privacy-summary">{t(shares.length?'Sharing preferences':'Only you can see this response.')}</span></button>
  </fieldset>
  {syncError&&<p role="status">{t(syncError==='unavailable'?'Dedicated storage is awaiting activation. Your response remains saved on this device.':syncError==='conflict'?'A response conflict is pending resolution. Your local changes were preserved.':'Your response is saved on this device and is awaiting synchronization.')}</p>}
  {error && <p role="alert">{t('Could not save the response. Please try again.')}</p>}
  <Button type="submit" variant="primary" disabled={saving||(!selected.length && !note.trim())}>{t('Save response')}</Button>
   <Button variant="ghost" disabled={saving||retryLocal.current} onClick={defer}>{t('Not now')}</Button>
  {saved?.status === 'answered' && (!confirmRemoval ? <Button variant="ghost" onClick={() => setConfirmRemoval(true)}>{t('Remove response')}</Button> : <div className="training-checkin-notice" role="group" aria-label={t('Remove this response?')}><p>{t('Remove this response?')}</p><Button variant="danger" onClick={() => finish('removed')}>{t('Confirm')}</Button><Button variant="ghost" onClick={() => setConfirmRemoval(false)}>{t('Cancel')}</Button></div>)}
 </form>
}
