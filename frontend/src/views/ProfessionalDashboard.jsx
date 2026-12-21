import { t } from '../lib/i18n.js'
import { appErrorMessage } from '../lib/app-errors.js'
import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import Link from '../components/ManagementLink.jsx'
import Icon from '../components/Icon.jsx'
import { useEffect, useMemo, useState } from 'react'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { useStore } from '../store/useStore.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { todayISO } from '../lib/format.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { professionalDate } from '../lib/professional-ux.js'
import { ManagementAvatar, ManagementStatus } from '../components/ManagementUI.jsx'
import { Button } from '../components/ui.jsx'
import ProfessionalInsightsPreview from '../components/professional/insights/ProfessionalInsightsPreview.jsx'
import './professional-dashboard.css'

function DashboardStudentRow({ student, attention = false }) {
  const draft = student.attentionReasons?.includes('draft')
  const status = attention
    ? draft ? 'Alterações não enviadas' : student.currentProgram ? 'Revisar acompanhamento' : null
    : ({ completed: 'Concluído', in_progress: 'Em andamento', scheduled: 'Programado' })[student.status]
  return <Link className="management-record professional-dashboard-row" to={`/professional/students/${student.studentUserId}`}>
    <ManagementAvatar name={student.displayName} avatarRef={student.avatarRef} userId={student.studentUserId} />
    <div><strong>{student.displayName}</strong><p data-empty={!student.workoutTitle && !student.currentProgram?.title}>{student.workoutTitle || student.currentProgram?.title || 'Sem plano de treino'}</p>{status && <ManagementStatus tone={draft ? 'warning' : 'neutral'}>{status}</ManagementStatus>}</div>
    <Icon name="chevronRight" className="professional-dashboard-row-open" />
  </Link>
}

export default function ProfessionalDashboard() {
  const { user } = useAuth()
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const name = useStore(state => state.S.profile?.name)
  const avatarId = useStore(state => state.S.profile?.avatarId)
  const [data, setData] = useState(null)
  const [attention, setAttention] = useState([])
  const [requests, setRequests] = useState({ items: [], total: null })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  useRelationshipRefresh(() => setRetry(value => value + 1))
  useEffect(() => {
    let alive = true
    setLoading(true)
    setData(null)
    setError('')
    Promise.all([
      repo.dashboardSummary({ localDate: todayISO(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
      repo.studentPage({ status: 'attention', limit: 10 }),
      repo.linkRequests(),
    ]).then(([summary, page, pending]) => {
      if (alive) {
        setData({ ...summary, attentionStudents: Number.isSafeInteger(page.total) && page.total >= 0 ? page.total : null })
        setAttention(page.items)
        setRequests(pending)
        setLoading(false)
      }
    }).catch(failure => {
      if (alive) {
        setError(appErrorMessage(failure, 'Não foi possível carregar a área profissional.'))
        setLoading(false)
      }
    })
    return () => { alive = false }
  }, [repo, user?.id, retry])
  return <ManagementLayout className="professional-dashboard" title={t('Área profissional')} subtitle={`Olá, ${name || 'profissional'}`} action={<Link to="/professional/profile" aria-label={t('Perfil')}><ManagementAvatar name={name} avatarRef={avatarId} /></Link>}>
    <div className="professional-dashboard-actions" role="group" aria-label="Ações principais">
      <Link className="management-button professional-dashboard-invite" to="/professional/invites"><Icon name="personPlus" />Convidar aluno</Link>
      <Link className="management-button" to="/professional/students"><Icon name="person2" />Ver alunos</Link>
    </div>
    {error && <p role="alert" className="fpp-inline-notice" data-tone="error">{error}<Button onClick={() => setRetry(value => value + 1)}>{t('Try again')}</Button></p>}
    {loading && <div className="professional-dashboard-loading" role="status"><p>Carregando sua área profissional…</p><div className="professional-dashboard-loading-lines" aria-hidden="true"><span /><span /><span /></div></div>}
    {data && <>
      <div className="management-overview fpp-screen-management-overview" data-attention={data.attentionStudents > 0}>
        <Link to="/professional/students"><strong data-empty={data.activeStudents == null}>{data.activeStudents ?? '—'}</strong><span>{data.activeStudents === 1 ? 'aluno ativo' : 'alunos ativos'}</span></Link>
        <div><strong data-empty={data.todayWorkouts == null}>{data.todayWorkouts ?? '—'}</strong><span>{data.todayWorkouts === 1 ? 'treino hoje' : 'treinos hoje'}</span></div>
        <Link to="/professional/students?status=attention"><strong data-empty={data.attentionStudents == null}>{data.attentionStudents ?? '—'}</strong><span>{data.attentionStudents === 1 ? 'precisa de atenção' : 'precisam de atenção'}</span></Link>
      </div>
      <section className="professional-dashboard-section" aria-labelledby="professional-dashboard-attention">
        <div className="professional-dashboard-section-heading"><h2 id="professional-dashboard-attention">Precisam de atenção</h2>{attention.length > 0 && <Link to="/professional/students?status=attention">Ver alunos</Link>}</div>
        {attention.length > 0 && <div className="professional-dashboard-list">{attention.map(student => <DashboardStudentRow key={student.studentUserId} student={student} attention />)}</div>}
        {!attention.length && data.attentionStudents === 0 && <p className="professional-dashboard-empty">{t('Nenhuma pendência identificada.')}</p>}
        {!attention.length && data.attentionStudents == null && <p className="professional-dashboard-empty">Não foi possível confirmar o total de pendências.</p>}
        {data.attentionStudents > attention.length && <Link className="professional-dashboard-section-more" to="/professional/students?status=attention">{t('Ver todos os alunos que precisam de atenção')}</Link>}
      </section>
      <details className="management-requests-details fpp-details-flow professional-dashboard-requests">
        <summary><span className="requests-summary-label"><span>Solicitações de vínculo · {requests.total ?? '—'}</span></span></summary>
        <div className="management-requests-content">
          {requests.items.map(request => <Link key={request.id} className="management-record professional-dashboard-row" to={`/professional/requests/${request.id}`}>
            <ManagementAvatar name={request.displayName} avatarRef={request.avatarRef} userId={request.studentUserId} />
            <div><strong>{request.displayName}</strong><p>{professionalDate(request.createdAt)}</p><ManagementStatus>Aguardando resposta</ManagementStatus></div>
            <Icon name="chevronRight" className="professional-dashboard-row-open" />
          </Link>)}
          {requests.total === 0 && <p className="management-requests-empty">Nenhuma solicitação pendente.</p>}
        </div>
      </details>
      <section className="professional-dashboard-section" aria-labelledby="professional-dashboard-today">
        <div className="professional-dashboard-section-heading"><h2 id="professional-dashboard-today">{t('Today')}</h2></div>
        {data.today.length > 0 ? <div className="professional-dashboard-list">{data.today.map(student => <DashboardStudentRow key={student.studentUserId} student={student} />)}</div> : <p className="professional-dashboard-empty">Nenhum treino previsto hoje.</p>}
      </section>
      <ProfessionalInsightsPreview />
    </>}
    <Link className="professional-dashboard-cycle-link" to="/professional/periodization"><Icon name="calendar" /><span>Ciclos de treinamento</span><Icon name="chevronRight" /></Link>
  </ManagementLayout>
}
