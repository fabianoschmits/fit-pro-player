import { t } from '../../lib/i18n.js'
import { DAYN, exCount } from '../../lib/format.js'
import { Button } from '../ui.jsx'
import Icon from '../Icon.jsx'
import { useUI } from '../../store/useUI.js'
import './professional-plan-flow.css'
export default function ProfessionalWeekAssignmentSheet({ day, state, onAssign, onClose }) {
 return <section className="professional-week-selector"><header><p>{t('Week schedule')}</p><h2>{t(DAYN[day])}</h2></header>
  <div className="fpp-choice-list">{[null,...state.routines].map(routine=>{
   const selected=(state.week[day]||null)===(routine?.id||null)
   return <Button key={routine?.id||'rest'} className="fpp-choice-row professional-week-option" aria-label={routine?.name||t('Rest')} aria-pressed={selected} onClick={()=>{onAssign(routine?.id||null);onClose()}}>
    <Icon name={routine?'dumbbell':'moon'}/><span className="professional-week-option-copy"><strong>{routine?.name||t('Rest')}</strong>{routine&&<small>{exCount(routine.ex?.length||0)}</small>}</span><span className="professional-week-option-mark" aria-hidden="true"><Icon name={selected?'check':'plus'}/></span>
   </Button>
  })}</div>
  <Button variant="ghost" className="professional-week-cancel" onClick={onClose}>{t('Cancel')}</Button></section>
}
export function openProfessionalWeekDay(day,state,onAssign) {
 const token=useUI.getState()
 token.openSheet(close=><ProfessionalWeekAssignmentSheet day={day} state={state} onAssign={onAssign} onClose={close}/>)
}
