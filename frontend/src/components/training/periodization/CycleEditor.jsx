import { Button, ActionMenu } from '../../ui.jsx'
import { t,dateLocale } from '../../../lib/i18n.js'
import { calendarDate } from '../../../lib/weekly-progress-calendar.js'
import { normalizeTrainingCycle,hasCycleStarted } from '../../../lib/training-periodization.js'
import Timeline from './CycleTimeline.jsx'
export const TYPES = ['adaptation', 'hypertrophy', 'strength', 'endurance', 'maintenance', 'deload', 'custom']
export const TYPE_LABELS = ['Adaptation', 'Hypertrophy', 'Strength', 'Endurance', 'Maintenance', 'Deload', 'Custom']
export const STEPS = ['Cycle information', 'Training blocks', 'Block plans', 'Review and activate']
const clone = value => JSON.parse(JSON.stringify(value))
const today = zone => calendarDate(new Date(), zone)
const uid = () => crypto.randomUUID()
const makeBlock = (weeks = 1, type = 'custom') => ({ id: uid(), name: t(TYPE_LABELS[TYPES.indexOf(type)] || 'Training block'), type, weeks, description: '', plan: { routines: [], week: {} }, progression: { mode: 'manual' }, goals: '', notes: '' })
export function newCycle(template) {
  const blocks = template === 8 ? [makeBlock(1, 'adaptation'), makeBlock(6, 'hypertrophy'), makeBlock(1, 'deload')] : template === 12 ? [makeBlock(2, 'adaptation'), makeBlock(4, 'hypertrophy'), makeBlock(5, 'strength'), makeBlock(1, 'deload')] : [makeBlock()]
  return normalizeTrainingCycle({ id: uid(), name: '', goal: '', description: '', startDate: today(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, status: 'draft', localOnly:true, blocks, pauses: [], reviews: [] })
}
const blockName = block => block.name || t(TYPE_LABELS[TYPES.indexOf(block.type)] || 'Training block')
const dateText = date => date ? new Date(`${String(date).slice(0, 10)}T12:00:00`).toLocaleDateString(dateLocale()) : '—'

export default function CycleEditor({draft,step,setStep,originalCycle,timeline,editable,update,updateBlock,moveBlock,busy,professional,scopeKey,online,cycle,requestStatus,persist,openBlock,studentId}){return <>
      <nav className="period-steps" aria-label={t('Cycle editor')}>{STEPS.map((label, index) => <button key={label} aria-current={step === index ? 'step' : undefined} onClick={() => setStep(index)}><span>{index + 1}</span>{t(label)}</button>)}</nav>
      {step === 0 && <section className="period-panel period-fields">
        <label>{t('Cycle name')}<input value={draft.name} onChange={event => update({ name: event.target.value })} maxLength={120} /></label>
        <label>{t('Goal')}<input value={draft.goal || ''} onChange={event => update({ goal: event.target.value })} /></label>
        <label>{t('Start date')}<input type="date" value={draft.startDate} disabled={Boolean(originalCycle && hasCycleStarted(originalCycle))} onChange={event => update({ startDate: event.target.value })} /></label>
        <label>{t('Description')}<textarea value={draft.description || ''} onChange={event => update({ description: event.target.value })} /></label>
        {draft.status === 'draft' && <div className="period-actions">{[8, 12, 0].map(template => <Button key={template} onClick={() => update({ blocks: newCycle(template).blocks })}>{template ? `${template} ${t('weeks')}` : t('Custom cycle')}</Button>)}</div>}
      </section>}
      {step === 1 && <section className="period-blocks">{timeline.map((row, index) => <article className="period-panel" key={row.id}>
        <div className="period-block-heading"><span className="period-number">{index + 1}</span><strong>{blockName(row)}</strong><small>{dateText(row.start)} – {dateText(row.lastDate || row.end)}</small></div>
        <fieldset disabled={!editable(row)} className="period-fields"><label>{t('Block name')}<input value={row.name || ''} onChange={event => updateBlock(row.id, { name: event.target.value })} /></label>
          <label>{t('Block type')}<select value={row.type} onChange={event => updateBlock(row.id, { type: event.target.value })}>{TYPES.map((type, i) => <option key={type} value={type}>{t(TYPE_LABELS[i])}</option>)}</select></label>
          <div className="period-duration"><span>{t('Duration')}</span><Button aria-label={t('Decrease duration')} disabled={row.weeks <= 1} onClick={() => updateBlock(row.id, { weeks: row.weeks - 1 })}>−</Button><strong>{row.weeks} {t('weeks')}</strong><Button aria-label={t('Increase duration')} onClick={() => updateBlock(row.id, { weeks: row.weeks + 1 })}>+</Button></div>
          <label>{t('Description')}<textarea value={row.description || ''} onChange={event => updateBlock(row.id, { description: event.target.value })} /></label>
          <ActionMenu label={t('More')} items={[
 {id:'up',label:t('Move up'),disabled:!index||!editable(timeline[index-1]),onSelect:()=>moveBlock(index,-1)},
 {id:'down',label:t('Move down'),disabled:index===timeline.length-1||!editable(timeline[index+1]),onSelect:()=>moveBlock(index,1)},
 {id:'duplicate',label:t('Duplicate'),disabled:!editable(row),onSelect:()=>update({blocks:[...draft.blocks,{...clone(draft.blocks[index]),id:uid()}]})},
 {id:'remove',label:t('Remove'),danger:true,disabled:!editable(row)||draft.blocks.length<=1,onSelect:()=>update({blocks:draft.blocks.filter(block=>block.id!==row.id)})},
]} />
        </fieldset>{!editable(row) && <p className="period-muted">{t('Started blocks are locked. Only future blocks can change.')}</p>}
      </article>)}<Timeline rows={timeline}/><Button onClick={() => update({ blocks: [...draft.blocks, makeBlock()] })}>{t('Add block')}</Button></section>}
      {step === 2 && <section className="period-blocks">{timeline.map(row=><article className="period-panel" key={row.id}><h2>{blockName(row)}</h2><p>{row.plan?.routines?.length||0} {t('Routines')}</p><Button onClick={()=>openBlock(row.id)}>{t('Block plans')}</Button></article>)}</section>}
      {step === 3 && <section className="period-panel"><h2>{draft.name || t('New cycle')}</h2><p>{draft.goal}</p><Timeline rows={timeline} /><p className="period-muted">{t('Review dates and prescriptions before activation.')}</p>{professional&&studentId&&<Button disabled={busy||!online} onClick={()=>requestStatus(cycle?.confirmed||cycle?.confirmedVersion?cycle.status:'scheduled')}>{t('Send for review')}</Button>}{!professional && <Button disabled={busy || (!online && scopeKey !== 'visitor')} onClick={() => requestStatus(draft.status === 'paused' ? 'paused' : draft.startDate > today(draft?.timeZone || cycle?.timeZone) ? 'scheduled' : 'active')}>{t('Activate cycle')}</Button>}</section>}
      <div className="period-footer"><Button disabled={busy} onClick={() => persist(draft)}>{t(draft.status === 'draft' ? 'Save draft and close' : 'Save changes')}</Button>{step > 0 && <Button onClick={() => setStep(step - 1)}>{t('Back')}</Button>}{step < 3 && <Button onClick={() => setStep(step + 1)}>{t('Continue')}</Button>}</div>
 </>}
