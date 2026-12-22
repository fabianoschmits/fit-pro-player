import { t } from '../../../lib/i18n.js'
import { professionalDate } from '../../../lib/professional-ux.js'
import Link from '../../ManagementLink.jsx'
import { buildProfessionalStudentSummary } from '../../../lib/professional-student-view-model.js'
import { assignmentLabel, deriveProfessionalPlanState } from '../../../lib/professional-plan-state.js'
import { professionalStudentSectionLocation } from '../../../lib/professional-workspace-navigation.js'
import Icon from '../../Icon.jsx'
import ProfessionalInsightsPreview from '../insights/ProfessionalInsightsPreview.jsx'
import '../../../weekly-progress.css'
export function StudentWeekMetrics({ summary }) {
 return <><p className="muted">{t('Only workouts linked to this professional are analyzed.')} {summary.period.isCurrentWeek && t('Today is still in progress.')}</p>
  <dl className="professional-summary-metrics">
   {[['Workouts',summary.metrics.workouts],['Sets',summary.metrics.completedSets],['Recorded time',summary.metrics.durationKnownWorkouts ? Math.round(summary.metrics.durationSeconds/60)+' min' : '—']].map(([label,value])=><div key={label}><dt>{t(label)}</dt><dd data-empty={value==='—' || undefined}>{value}</dd></div>)}
   {summary.plannedWorkouts != null && <div><dt>{t('Planned workouts')}</dt><dd>{summary.plannedWorkouts}</dd></div>}
  </dl>
  {summary.metrics.durationKnownWorkouts < summary.metrics.workouts && <p>{t('Time recorded in {0} of {1} sessions',summary.metrics.durationKnownWorkouts,summary.metrics.workouts)}</p>}
  {!summary.coverageComplete && <p className="fpp-inline-notice">{t('Only loaded workouts are shown. History is incomplete.')}</p>}
  {summary.adhesionPercent != null && <p>{t('Planned workouts')}: {Math.round(summary.adhesionPercent)}%</p>}
  {summary.planning.eligibleWorkouts > 0 && <p>{t('Execution of adjusted sets')}: {Math.round(summary.planning.adjustedCompletion)}% · {t('Comparable sessions: {0} of {1}',summary.planning.eligibleWorkouts,summary.metrics.workouts)}</p>}
 </>
}
export default function ProfessionalStudentOverview({ detail, studentId, insights, state, children }) {
 const plan=deriveProfessionalPlanState({assignments:detail.assignments}), summary=buildProfessionalStudentSummary({detail,insightsContext:insights?.data})
 const selected=plan.selectedAssignment
 const sent=plan.latestSentAssignment
 const training=professionalStudentSectionLocation(studentId,'training')
 return <div className="professional-student-overview coach-profile-overview">
  <section className="professional-plan-state coach-card coach-card--accent student-primary-training">
   <span className="coach-icon"><Icon name="dumbbell"/></span><h2>{t(selected?'Plan in use':sent?'Sent plan':'Training plan')}</h2>
   <p data-empty={!selected && !sent || undefined}>{selected||sent ? assignmentLabel(selected||sent) : t('No confirmed plan')}</p>
   {sent && !selected && <small>{t('Use of this professional plan is not confirmed')}</small>}
   {plan.applicationState==='update_pending' && <small>{t('Update sent; previous version remains in use')}</small>}
   <div className="student-plan-links">
    {detail.relationshipActive && <Link className="management-button management-button-primary" to={'/professional/students/'+studentId+'/plan'} state={{...state,studentPlanReturn:'summary'}}><Icon name="clipboard"/>{t(selected || sent ? 'Open plan editor' : 'Build plan')}</Link>}
    {(selected || sent) && <Link className="management-button" state={state} to={training}>{t('View plan')}</Link>}
   </div>
  </section>
  <section className="student-latest-activity coach-card"><span className="coach-icon"><Icon name="history"/></span><h2>{t('Last shared activity')}</h2>{summary.lastExecution?<Link to={professionalStudentSectionLocation(studentId,'history')+'&execution='+encodeURIComponent(summary.lastExecution.executionId)} state={state}><span><strong>{summary.lastExecution.name || t('Workout')}</strong><small>{professionalDate(summary.lastExecution.startedAt,true)}</small></span><Icon name="chevronRight"/></Link>:<p className="fpp-empty-inline">{t('No shared activity recorded')}</p>}</section>
  {children}
  <section className="student-week-overview coach-card"><span className="coach-icon"><Icon name="chart"/></span><h2>{t('This week')}</h2><StudentWeekMetrics summary={summary}/>
   <Link state={state} to={professionalStudentSectionLocation(studentId,'evolution')}>{t('Training progress')}<Icon name="chevronRight"/></Link>
  </section>
  {detail.relationshipActive&&<ProfessionalInsightsPreview studentId={studentId} resource={insights} state={state}/>}
 </div>
}
