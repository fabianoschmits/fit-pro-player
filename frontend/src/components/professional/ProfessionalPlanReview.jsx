import { t } from '../../lib/i18n.js'
import { workspaceToWeeklyPlan } from '../../lib/training-workspace.js'
import { compareProfessionalPlanVersions } from '../../lib/professional-plan-diff.js'
import { estimateWorkoutDuration } from '../../lib/workout-duration.js'
import TrainingPlanPreview from '../training/TrainingPlanPreview.jsx'
import { Button, ActionGroup } from '../ui.jsx'
export default function ProfessionalPlanReview({ student, title, workspace, previousVersion=null, onBack, onSave, onSend, busy=false }) {
 const next=workspaceToWeeklyPlan(workspace),assigned=workspace.routines.filter(r=>Object.values(workspace.week).includes(r.id))
 const comparable=previousVersion&&[previousVersion.weekly_plan||{},next.weeklyPlan].every(plan=>Object.values(plan).every(entries=>new Set(entries.map(e=>e.exerciseId)).size===entries.length))
 const diff=comparable?compareProfessionalPlanVersions(previousVersion,next):null
 return <section className="professional-plan-review"><h2>{t('Review and send')}</h2><p>{student.displayName}</p><h3>{title}</h3>
  <p>{t('Delivery does not mean application.')}</p>
  <div className="management-record-list">{assigned.map(r=><div key={r.id} className="management-record"><div><strong>{r.name}</strong><p>{r.ex.length} {t('Exercises')} · {r.ex.reduce((n,e)=>n+Number(e.sets||0),0)} {t('Sets')} · ~{Math.ceil(estimateWorkoutDuration(r.ex,{restSec:90})/60)} min</p></div></div>)}</div>
  {workspace.routines.length>assigned.length&&<p>{t('Unassigned routines are kept in the draft and are not sent.')}</p>}
  {diff?<p>{t('Changed days')}: {diff.affectedDays.length}</p>:previousVersion?<p>{t('Detailed differences are unavailable. Review the full plan.')}</p>:null}
  <TrainingPlanPreview variant="professional" state={workspace}/>
  <ActionGroup className="management-plan-actions"><Button disabled={busy} onClick={onBack}>{t('Back to editing')}</Button><Button disabled={busy} onAction={onSave}>{t('Save draft')}</Button><Button disabled={busy} variant="primary" onAction={onSend}>{t('Confirm send')}</Button></ActionGroup>
 </section>
}
