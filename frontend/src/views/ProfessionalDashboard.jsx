import { useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthProvider.jsx'
import { useStore } from '../store/useStore.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { todayISO } from '../lib/format.js'
import { t } from '../lib/i18n.js'
import { professionalDate } from '../lib/professional-ux.js'
import { useProfessionalResource } from '../features/professional/hooks/useProfessionalResource.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { ManagementAvatar, ManagementPanel } from '../components/ManagementUI.jsx'
import Link from '../components/ManagementLink.jsx'
import ProfessionalStudentRow from '../components/professional/ProfessionalStudentRow.jsx'
import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import { Button } from '../components/ui.jsx'
function ResourceStatus({ resource }) {
 return resource.error ? <p role="alert">{t('Could not load data.')} <Button onClick={resource.retry}>{t('Try again')}</Button></p> : !resource.data ? <p role="status">{t('Loading…')}</p> : null
}
export default function ProfessionalDashboard() {
 const { user } = useAuth(), [revision, setRevision] = useState(0)
 const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
 const profile = useStore(s => s.S.profile)
 useRelationshipRefresh(() => setRevision(value => value + 1))
 const localDate = todayISO(), timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
 const summary = useProfessionalResource({ accountId: user?.id, resourceKey: 'dashboard:' + localDate + ':' + timeZone + ':' + revision, load: () => repo.dashboardSummary({ localDate, timeZone }) })
 const attention = useProfessionalResource({ accountId: user?.id, resourceKey: 'attention:' + revision, load: () => repo.studentPage({ status: 'attention', limit: 10 }) })
 const requests = useProfessionalResource({ accountId: user?.id, resourceKey: 'requests:' + revision, load: () => repo.linkRequests() })
 const metrics = [
  ['Active students', summary.data?.activeStudents, '/professional/students?status=active'],
  ['Today’s scheduled workouts', summary.data?.todayWorkouts, '#professional-today'],
  ['Students needing attention', attention.data?.total, '/professional/students?status=attention'],
  ['Pending requests', requests.data?.total, '#professional-requests'],
 ]
 const scrollSection = (event, id) => { event.preventDefault(); document.getElementById(id)?.scrollIntoView({ block: 'start' }) }
 return <ManagementLayout title={t('Overview')} subtitle={profile?.name} action={<Link to="/professional/profile" aria-label={t('Perfil profissional')}><ManagementAvatar name={profile?.name} avatarRef={profile?.avatarId}/></Link>}>
  <div className="management-overview">{metrics.map(([label, value, to]) => <Link key={label} to={to.startsWith('#') ? '/professional' : to} onClick={to.startsWith('#') ? e => scrollSection(e, to.slice(1)) : undefined}><strong>{value ?? '—'}</strong><span>{t(label)}</span></Link>)}</div>
  <ManagementPanel title={t('Students needing attention')}><ResourceStatus resource={attention}/><div className="management-record-list">{attention.data?.items.map(student => <ProfessionalStudentRow key={student.studentUserId} student={student}/>)}</div>
   {attention.data?.total === 0 && <p>{t('Nenhuma pendência identificada.')}</p>}{attention.data?.hasMore && <Link to="/professional/students?status=attention">{t('Ver todos os alunos que precisam de atenção')}</Link>}</ManagementPanel>
  <section id="professional-today"><h2>{t('Today’s scheduled workouts')}</h2><ResourceStatus resource={summary}/><div className="management-record-list">{summary.data?.today?.map(student => <ProfessionalStudentRow key={student.studentUserId} student={student} to={'/professional/students/' + student.studentUserId + (student.executionId ? '?section=history&execution=' + encodeURIComponent(student.executionId) : '?section=training')}/>)}</div>
   {summary.data?.today?.length === 0 && <p>{t('No scheduled workouts today.')}</p>}{summary.data?.todayWorkouts > summary.data?.today?.length && <p>{t('Showing {0} of {1}', summary.data.today.length, summary.data.todayWorkouts)}</p>}</section>
  <section id="professional-requests"><h2>{t('Pending requests')}</h2><ResourceStatus resource={requests}/><div className="management-record-list">{requests.data?.items.map(request => <Link className="management-record" key={request.id} to={'/professional/requests/' + request.id}><ManagementAvatar name={request.displayName} avatarRef={request.avatarRef} lookupMissingAvatar={false}/><div><strong>{request.displayName}</strong><p>{professionalDate(request.createdAt)}</p><span>{t('Awaiting response')}</span></div></Link>)}</div>{requests.data?.total === 0 && <p>{t('No pending requests.')}</p>}</section>
  {summary.data?.recentActivity?.length > 0 && <ManagementPanel title={t('Recent activity')}><div className="management-record-list">{summary.data.recentActivity.map(item => <Link key={item.id} className="management-record" to={'/professional/students/' + item.studentUserId + '?section=history&execution=' + encodeURIComponent(item.id)}><div><strong>{item.displayName}</strong><p>{item.programTitle} · {professionalDate(item.startedAt, true)}</p><span>{t(item.status === 'completed' ? 'Completed' : item.status === 'abandoned' ? 'Interrupted' : 'In progress')}</span></div></Link>)}</div></ManagementPanel>}
 </ManagementLayout>
}
