import { useId, useState } from 'react'
import './mobile-training.css'
import Media from '../Media.jsx'
import ExerciseSpriteThumb from '../ExerciseSpriteThumb.jsx'
import { exOr, exerciseName } from '../../lib/exercises.js'
import { fromDisplayMass } from '../../lib/mass.js'
import { exLine } from '../../lib/history.js'
import { t } from '../../lib/i18n.js'
import Icon from '../Icon.jsx'
import { Button, NumberField, TextArea, ActionMenu } from '../ui.jsx'
export default function ExerciseCard({ entry, unit = 'kg', showPrescription = false, onEdit = undefined, onChange = undefined, children = undefined, actions = undefined, exerciseCatalog = undefined, avatarSex = undefined }) {
 const [expanded,setExpanded]=useState(false),id=useId(),ex=exerciseCatalog ? exerciseCatalog.get(entry.id)||{id:entry.id,n:t('Unknown exercise')} : exOr(entry.id)
 const prescriptionUnit = entry.unit === 'lb' ? 'lb' : 'kg'
 const normalized = (showPrescription || onChange) && prescriptionUnit === 'lb' ? {...entry,weight:fromDisplayMass(entry.weight, 'lb')} : entry
 const line = exLine(normalized, onChange ? prescriptionUnit : unit)
 const effort = [entry.rir != null && 'RIR ' + entry.rir, entry.rpe != null && 'RPE ' + entry.rpe].filter(Boolean)
 const numeric=(label,key,value,max,integer=false)=><label>{t(label)}{key==='weight' && ' (' + prescriptionUnit + ')'}<NumberField decimal={!integer} aria-label={t(label)} value={value} onChange={next=>onChange({[key]:Math.min(max,integer?Math.max(1,Math.round(next)):next)})}/></label>
 return <article className="card training-exercise-card" data-professional-edit={onChange?true:undefined}>
  <div className="routine-item-heading"><button type="button" className="routine-item-main" aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(v=>!v)}>
   <ExerciseSpriteThumb ex={ex}/><span className="grow"><strong className="tt">{exerciseName(ex)}</strong><span className="ss">{line}</span>
   {showPrescription && (entry.rest != null || effort.length > 0) && <span className="ss">{[entry.rest != null && t('Rest') + ' ' + entry.rest + ' s', ...effort].filter(Boolean).join(' · ')}</span>}
   {!showPrescription && <span className="ss">{t(ex.tg||ex.bp)}</span>}</span><Icon name={expanded?'minus':'plus'}/>
  </button>{actions?.length>0&&<ActionMenu label={t('More')} items={actions}/>}</div>
  {showPrescription && entry.notes && <p className="prescribed-note">{entry.notes}</p>}
  {onChange&&<div className="professional-exercise-fields">
   {numeric('Sets','sets',entry.sets,50,true)}
   {entry.mode==='cardio'||entry.min!=null?<>{numeric('Minutes','min',entry.min||20,1440)}{numeric('Speed','speed',entry.speed||0,100)}</>:entry.mode==='time'?numeric('Seconds','sec',entry.sec||45,86400):numeric('Reps','reps',entry.reps,500,true)}
   {entry.mode!=='cardio'&&entry.min==null&&numeric('Load','weight',entry.weight??0,10000)}
   {numeric('Rest (s)','rest',entry.rest??90,3600)}
   <details className="professional-exercise-advanced"><summary>{t('Notes')} · RIR / RPE</summary>
    <label className="professional-exercise-note">{t('Notes')}<TextArea maxLength={500} value={entry.notes||''} onChange={e=>onChange({notes:e.target.value})}/></label><label>{t('RIR')}<NumberField nullable value={entry.rir} onChange={rir=>onChange({rir:rir==null?null:Math.min(10,rir),rpe:null,effort:'rir'})}/></label><label>{t('RPE')}<NumberField nullable value={entry.rpe} onChange={rpe=>onChange({rpe:rpe==null?null:Math.min(10,rpe),rir:null,effort:'rpe'})}/></label>{onEdit&&<Button onClick={onEdit}>{t('Editar exercício')}</Button>}</details>
   {(entry.notes || effort.length > 0) && <p className="prescribed-note">{[entry.notes,...effort].filter(Boolean).join(' · ')}</p>}
  </div>}
  {expanded&&<div id={id} className="training-exercise-details"><Media ex={ex} compact avatarSex={avatarSex}/>{!showPrescription && <><p>{line}</p>{entry.rest!=null&&<p>{entry.rest} s · {t('Rest')}</p>}{entry.notes&&<p>{entry.notes}</p>}{entry.rir!=null&&<p>{t('RIR')}: {entry.rir}</p>}{entry.rpe!=null&&<p>{t('RPE')}: {entry.rpe}</p>}</>}{onEdit&&!actions?.length&&!onChange&&<Button onClick={onEdit}>{t('Editar exercício')}</Button>}</div>}{children}
 </article>
}
