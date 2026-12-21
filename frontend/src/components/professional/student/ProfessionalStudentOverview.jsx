import { useNavigate } from 'react-router-dom'
import { t } from '../../../lib/i18n.js'
import { professionalDate } from '../../../lib/professional-ux.js'
import Link from '../../ManagementLink.jsx'
import { buildProfessionalStudentSummary } from '../../../lib/professional-student-view-model.js'
import { deriveProfessionalPlanState } from '../../../lib/professional-plan-state.js'
import { professionalStudentSectionLocation } from '../../../lib/professional-workspace-navigation.js'
import WeeklyActivityChart from '../../training/weekly/WeeklyActivityChart.jsx'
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
export default function ProfessionalStudentOverview({ detail, studentId, insights, state }) {
 const nav=useNavigate()
 const alert=insights?.alerts?.filter(a=>a.status==='new').sort((a,b)=>['review','attention','positive'].indexOf(a.priority)-['review','attention','positive'].indexOf(b.priority))[0]
 const plan=deriveProfessionalPlanState({assignments:detail.assignments}), summary=buildProfessionalStudentSummary({detail,insightsContext:insights?.data})
 const nextLocation=plan.applicationState==='update_pending'?professionalStudentSectionLocation(studentId,'training'):alert?'/professional/insights?student='+encodeURIComponent(studentId)+'&alert='+encodeURIComponent(alert.episodeKey):professionalStudentSectionLocation(studentId,plan.latestSentAssignment?'history':'training')
 return <div className="professional-student-overview">
  <section><h2>{t('Last shared activity')}</h2>{summary.lastExecution?<Link to={professionalStudentSectionLocation(studentId,'history')+'&execution='+encodeURIComponent(summary.lastExecution.executionId)} state={state}><strong>{summary.lastExecution.name || t('Workout')}</strong><p>{professionalDate(summary.lastExecution.startedAt,true)}</p></Link>:<p className="fpp-empty-inline">{t('No shared activity recorded')}</p>}</section>
  <section className="professional-plan-state"><h2>{t('Plan in use')}</h2><p data-empty={!plan.selectedAssignment || undefined}>{plan.selectedAssignment?plan.selectedAssignment.program_title+(plan.selectedAssignment.version_number!=null?' · v'+plan.selectedAssignment.version_number:''):t('Use of this professional plan is not confirmed')}</p>
   <p>{t('Draft changes have not been checked in this view.')}</p><Link className="management-button" state={state} to={professionalStudentSectionLocation(studentId,'training')}>{t('View plan')} →</Link></section>
  <section><h2>{t('This week')}</h2><StudentWeekMetrics summary={summary}/><WeeklyActivityChart summary={summary} onDay={date=>nav(professionalStudentSectionLocation(studentId,'history')+'&from='+date+'&to='+date)}/></section>
  {detail.relationshipActive&&<><section><h2>{t('Next action')}</h2><Link className="management-button management-button-primary" state={state} to={nextLocation}>{t(alert?alert.suggestedAction:plan.latestSentAssignment?'View student history':'View plan')} →</Link></section><ProfessionalInsightsPreview studentId={studentId} resource={insights} state={state}/></>}
 </div>
}
