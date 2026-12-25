import { t } from '../../lib/i18n.js'
import { DAYN, exCount } from '../../lib/format.js'
import { weeklyExerciseCatalog } from '../../lib/exercises.js'
import { workspaceToWeeklyPlan } from '../../lib/training-workspace.js'
import { validateAvailableWeeklyPlan } from '../../lib/professional-program.js'
import { compareProfessionalPlanVersions } from '../../lib/professional-plan-diff.js'
import { estimateWorkoutDuration } from '../../lib/workout-duration.js'
import { ProfessionalPrescription } from '../ProfessionalPrescription.jsx'
import Icon from '../Icon.jsx'
import { Button, ActionGroup } from '../ui.jsx'
import './professional-plan-flow.css'
const catalog = weeklyExerciseCatalog([])
const dayOrder = [1,2,3,4,5,6,0]
const durationContext = { restSec:90, exerciseIndex:Object.fromEntries(catalog) }
export default function ProfessionalPlanReview({ student, title, workspace, previousVersion=null, onBack, onSave, onSend, busy=false }) {
 const next=workspaceToWeeklyPlan(workspace)
 const assigned=workspace.routines.filter(r=>r.ex.length && dayOrder.some(day=>workspace.week[day]===r.id))
 const valid=validateAvailableWeeklyPlan(next.weeklyPlan).ok
 const comparable=previousVersion&&[previousVersion.weekly_plan||{},next.weeklyPlan].every(plan=>Object.values(plan).every(entries=>new Set(entries.map(e=>e.exerciseId)).size===entries.length))
 const diff=comparable?compareProfessionalPlanVersions(previousVersion,next):null
 return <section className="professional-plan-review">
  <header className="professional-review-heading"><h2>{t('Review and send')}</h2><div className="professional-review-recipient"><Icon name="person"/><p>{student.displayName}</p></div><h3>{title}</h3></header>
  <p className="professional-review-notice"><Icon name="info"/><span>{t('Delivery does not mean application.')}</span></p>
  {!valid&&<p className="professional-review-warning" role="alert">{t('Add eligible exercises and assign training days before sending.')}</p>}
  <div className="professional-review-list">{assigned.map(routine=>{
   const days=dayOrder.filter(day=>workspace.week[day]===routine.id)
   return <details key={routine.id} className="professional-review-routine"><summary>
    <span className="professional-review-routine-copy"><strong>{routine.name}</strong><span className="professional-review-days">{days.map(day=><span key={day}>{t(DAYN[day])}</span>)}</span><small>{exCount(routine.ex.length)} · {routine.ex.reduce((n,e)=>n+Number(e.sets||0),0)} {t('Sets')} · ~{Math.ceil(estimateWorkoutDuration(routine.ex,durationContext)/60)} min</small></span>
   </summary><div className="professional-review-prescription"><ProfessionalPrescription entries={routine.ex} unit={workspace.displayUnit||'kg'} avatarSex={student.profile?.sex}/></div></details>
  })}</div>
  {workspace.routines.length>assigned.length&&<p className="professional-review-draft-note">{t('Unassigned routines are kept in the draft and are not sent.')}</p>}
  {diff?<p className="professional-review-diff">{t('Changed days')}: {diff.affectedDays.length}</p>:previousVersion?<p className="professional-review-draft-note">{t('Detailed differences are unavailable. Review the full plan.')}</p>:null}
  <ActionGroup className="management-plan-actions professional-review-actions"><Button disabled={busy||!valid} variant="primary" onAction={onSend}>{t('Confirm send')}</Button><Button disabled={busy} onAction={onSave}>{t('Save draft')}</Button><Button disabled={busy} variant="ghost" onClick={onBack}>{t('Back to editing')}</Button></ActionGroup>
 </section>
}
