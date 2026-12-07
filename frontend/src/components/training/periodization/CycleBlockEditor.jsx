import { t,dateLocale } from '../../../lib/i18n.js'
import { Button } from '../../ui.jsx'
import {copyCyclePlan} from '../../../lib/training-periodization.js'
import { RoutineEditor } from '../../../views/RoutineEdit.jsx'
const clone=value=>structuredClone(value)
const blockName=row=>row.name||t('Training block')
export default function CycleBlockEditor({row,S,professional,sources,updateBlock,editable,busy,openRoutine,routineId,onBack,retainReferences=false}){
 if(!row)return <p role="status">{t('Training block')}</p>
 const routine=row.plan?.routines?.find(item=>item.id===routineId)
 if(routineId&&!routine)return <><p role="status">{t('Routine unavailable')}</p><Button onClick={onBack}>{t('Back')}</Button></>
 if(routine){
  const workspace={...S,...row.plan,routines:row.plan.routines.map(item=>({...item,assigned:false}))}
  return <RoutineEditor state={workspace} routineId={routine.id} mode={professional?'professional':'athlete'} readOnly={!editable(row)||Boolean(row.plan?.programAssignmentId)} onUpdate={mutate=>{if(!editable(row)||row.plan?.programAssignmentId)return;const next=clone(workspace);mutate(next);updateBlock(row.id,{plan:{...row.plan,routines:next.routines,week:next.week}})}} onSave={()=>true} onBack={onBack} onOpen={id=>openRoutine(row.id,id)}/>
 }
 return <section className="period-panel period-fields">
<h2>{blockName(row)}</h2><fieldset disabled={!editable(row)} className="period-fields">
        <label>{t('Copy a training plan')}<select value="" onChange={event => { const source = sources.find(item => item.id === event.target.value); if (source) updateBlock(row.id, { plan: copyCyclePlan(source,{retainReferences}) }) }}><option value="">{t('Select plan')}</option>{sources.map(source => <option key={source.id} value={source.id}>{source.name}</option>)}</select></label>
        <p className="period-muted">{t('A frozen copy preserves the prescription for this block.')}</p><Button aria-pressed={row.plan?.rest === true} onClick={() => updateBlock(row.id, { plan: { routines: [], week: {}, rest: true } })}>{t('Rest')}</Button>
        {(row.plan?.routines || []).map(routine => <div key={routine.id} className="period-routine"><span>{routine.name}</span>{<Button disabled={busy} onClick={() => openRoutine(row.id,routine.id)}>{t('Open routine')}</Button>}</div>)}
        <div className="period-week">{[1, 2, 3, 4, 5, 6, 0].map(day => <label key={day}>{new Intl.DateTimeFormat(dateLocale(), { weekday: 'short' }).format(new Date(2026, 10, 1 + day))}<select disabled={Boolean(row.plan?.programAssignmentId)} value={row.plan?.week?.[day] || ''} onChange={event => updateBlock(row.id, { plan: { ...row.plan, week: { ...row.plan.week, [day]: event.target.value || null } } })}><option value="">{t('Rest')}</option>{(row.plan?.routines || []).map(routine => <option key={routine.id} value={routine.id}>{routine.name}</option>)}</select></label>)}</div>
        <details><summary>{t('More')}</summary><label>{t('Progression')}<select value={row.progression?.mode || 'manual'} onChange={event => updateBlock(row.id, { progression: { ...row.progression, mode: event.target.value, ...(event.target.value === 'volume' ? { weeklySets: Array.from({ length: row.weeks }, (_, i) => row.progression?.weeklySets?.[i] || 3) } : {}) } })}>{['manual', 'reps', 'load', 'volume'].map((mode, i) => <option key={mode} value={mode}>{t(['Manual', 'Repetitions', 'Load', 'Volume'][i])}</option>)}</select></label>
        {['reps', 'load'].includes(row.progression?.mode) && <div className="period-week">{[['repsMin', 'Minimum repetitions'], ['repsMax', 'Maximum repetitions']].map(([field, label]) => <label key={field}>{t(label)}<input type="number" min="1" max="100" step="1" value={row.progression?.[field] ?? ''} onChange={event => updateBlock(row.id, { progression: { ...row.progression, [field]: event.target.value ? Number(event.target.value) : undefined } })} /></label>)}</div>}
        {row.progression?.mode === 'load' && <label>{t('Increment')}<input type="number" min="0" step="0.5" value={row.progression?.increment ?? ''} onChange={event => updateBlock(row.id, { progression: { ...row.progression, increment: Number(event.target.value), unit: row.progression?.unit || 'kg' } })} /></label>}
        {row.progression?.mode === 'reps' && <p className="period-muted">{t('Repetition ranges guide review suggestions. Confirm changes before training.')}</p>}
        {row.progression?.mode === 'volume' && <p className="period-muted">{t('Weekly sets are part of the confirmed prescription before Flex.')}</p>}
        {row.progression?.mode === 'load' && <><label>{t('Unit')}<select value={row.progression.unit || 'kg'} onChange={event => updateBlock(row.id, { progression: { ...row.progression, unit: event.target.value } })}><option value="kg">kg</option><option value="percent">%</option></select></label><p className="period-muted">{t('Load progression is a planning guide. Confirm loads during each workout.')}</p></>}
        {row.progression?.mode === 'volume' && <div className="period-week">{Array.from({ length: row.weeks }, (_, index) => <label key={index}>{t('Week')} {index + 1} · {t('Sets')}<input type="number" min="1" max="100" step="1" required value={row.progression.weeklySets?.[index] ?? 3} onChange={event => { const weeklySets = [...(row.progression.weeklySets || Array(row.weeks).fill(3))]; weeklySets[index] = Number(event.target.value); updateBlock(row.id, { progression: { ...row.progression, weeklySets } }) }} /></label>)}</div>}
        <label>{t('Goal')}<textarea value={row.goals || ''} onChange={event => updateBlock(row.id, { goals: event.target.value })} /></label>
        <label>{t('Notes')}<textarea value={row.notes || ''} onChange={event => updateBlock(row.id, { notes: event.target.value })} /></label>
        </details>
      </fieldset><Button variant="ghost" onClick={onBack}>{t('Back')}</Button></section>
}
