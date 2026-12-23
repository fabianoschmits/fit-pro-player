import { t, dateLocale } from '../../../lib/i18n.js'
import { professionalDate } from '../../../lib/professional-ux.js'
import Link from '../../ManagementLink.jsx'
import { buildProfessionalStudentSummary } from '../../../lib/professional-student-view-model.js'
import { professionalStudentSectionLocation } from '../../../lib/professional-workspace-navigation.js'
import { useProfessionalResource } from '../../../features/professional/hooks/useProfessionalResource.js'
import Icon from '../../Icon.jsx'
import ProfessionalInsightsPreview from '../insights/ProfessionalInsightsPreview.jsx'
import ProfessionalStudentCycle from './ProfessionalStudentCycle.jsx'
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

// Most recent private note, shown only to the professional. The full timeline
// and the composer live in the Notas tab; this card never sends anything.
function RecentNote({ repo, detail, studentId, accountId, relationshipId, state }) {
 const resource=useProfessionalResource({accountId:detail.relationshipActive?accountId:null,resourceKey:'recent-note:'+studentId+':'+relationshipId,load:()=>repo.studentNotes(studentId)})
 const notes=detail.relationshipActive?resource.data:(detail.notes||[])
 const latest=notes?.length?[...notes].sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)))[0]:null
 const notesLocation=professionalStudentSectionLocation(studentId,'notes')
 return <section className="student-recent-note coach-card">
  <span className="coach-icon"><Icon name="clipboard"/></span><h2>Nota recente</h2>
  {detail.relationshipActive&&resource.error?<p role="alert">{t('Could not load data.')} <button type="button" className="student-inline-retry" onClick={resource.retry}>{t('Try again')}</button></p>
   :detail.relationshipActive&&!resource.data?<p role="status">{t('Loading…')}</p>
   :latest?<><p className="student-recent-note-body">{latest.body}</p><small>{new Date(latest.createdAt).toLocaleString(dateLocale(),{dateStyle:'short',timeStyle:'short'})} · {t('Visible only to you. Not sent to the student.')}</small></>
   :<p className="fpp-empty-inline">{t('No notes yet.')}</p>}
  <Link state={state} to={notesLocation}>{detail.relationshipActive?(latest?'Ver notas':'Adicionar nota'):'Ver notas'}<Icon name="chevronRight"/></Link>
 </section>
}

// Resumo: plan status and the primary action live in the student header, so
// this tab answers "how is the student doing?" — last activity, this week,
// alerts, the most recent private note and the current cycle.
export default function ProfessionalStudentOverview({ detail, studentId, insights, state, repo, accountId, relationshipId }) {
 const summary=buildProfessionalStudentSummary({detail,insightsContext:insights?.data})
 return <div className="professional-student-overview coach-profile-overview">
  <section className="student-latest-activity coach-card"><span className="coach-icon"><Icon name="history"/></span><h2>{t('Last shared activity')}</h2>{summary.lastExecution?<Link to={professionalStudentSectionLocation(studentId,'history')+'&execution='+encodeURIComponent(summary.lastExecution.executionId)} state={state}><span><strong>{summary.lastExecution.name || t('Workout')}</strong><small>{professionalDate(summary.lastExecution.startedAt,true)}</small></span><Icon name="chevronRight"/></Link>:<p className="fpp-empty-inline">{t('No shared activity recorded')}</p>}</section>
  <section className="student-week-overview coach-card"><span className="coach-icon"><Icon name="chart"/></span><h2>{t('This week')}</h2><StudentWeekMetrics summary={summary}/>
   <Link state={state} to={professionalStudentSectionLocation(studentId,'evolution')}>{t('Training progress')}<Icon name="chevronRight"/></Link>
  </section>
  {detail.relationshipActive&&<ProfessionalInsightsPreview studentId={studentId} resource={insights} state={state}/>}
  <RecentNote repo={repo} detail={detail} studentId={studentId} accountId={accountId} relationshipId={relationshipId} state={state}/>
  {detail.relationshipActive&&<ProfessionalStudentCycle studentId={studentId}/>}
 </div>
}
