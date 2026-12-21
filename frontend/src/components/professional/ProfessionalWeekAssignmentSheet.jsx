import { t } from '../../lib/i18n.js'
import { DAYS } from '../../lib/format.js'
import { Button } from '../ui.jsx'
import { useUI } from '../../store/useUI.js'
export default function ProfessionalWeekAssignmentSheet({ day, state, onAssign, onClose }) {
 return <section className="professional-week-selector"><h2>{t('Week schedule')} · {t(DAYS[day])}</h2>
  <div className="fpp-choice-list">{[null,...state.routines].map(routine=><Button key={routine?.id||'rest'} className="fpp-choice-row" aria-pressed={(state.week[day]||null)===(routine?.id||null)} onClick={()=>{onAssign(routine?.id||null);onClose()}}>{routine?.name||t('Rest')}</Button>)}</div>
  <Button variant="ghost" onClick={onClose}>{t('Cancel')}</Button></section>
}
export function openProfessionalWeekDay(day,state,onAssign) {
 const token=useUI.getState()
 token.openSheet(close=><ProfessionalWeekAssignmentSheet day={day} state={state} onAssign={onAssign} onClose={close}/>)
}
