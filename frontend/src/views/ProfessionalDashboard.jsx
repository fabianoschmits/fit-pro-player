import { dateLocale, t } from '../lib/i18n.js'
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
import { useSearchParams } from 'react-router-dom'
import { ManagementAvatar } from '../components/ManagementUI.jsx'
import { Button } from '../components/ui.jsx'
import ProfessionalInsightsPreview from '../components/professional/insights/ProfessionalInsightsPreview.jsx'
import './professional-dashboard.css'

function AgendaRow({ student, attention }) {
  const base = '/professional/students/' + encodeURIComponent(student.studentUserId)
  const draft = attention && student.attentionReasons?.includes('draft')
  const needsPlan = attention && !student.currentProgram
  const status = attention
    ? draft ? 'Alterações não enviadas' : needsPlan ? 'Sem plano de treino' : 'Revisar acompanhamento'
    : ({ completed: 'Concluído', in_progress: 'Em andamento', scheduled: 'Programado' })[student.status]
  const destination = attention
    ? draft || needsPlan ? base + '/plan' : base + '?section=evolution'
    : student.executionId ? base + '?section=history&execution=' + encodeURIComponent(student.executionId) : base + '?section=training'
  const action = attention
    ? draft ? 'Continuar rascunho' : needsPlan ? t('Build plan') : t('Training progress')
    : student.workoutTitle || student.currentProgram?.title || t('Training')
  const back = {workspaceReturnTo:attention ? '/professional?view=attention' : '/professional?view=today'}
  return <article className="professional-dashboard-row" data-state={attention?'attention':student.status}>
    <Link to={base} state={back} className="agenda-person">
      <ManagementAvatar name={student.displayName} avatarRef={student.avatarRef} userId={student.studentUserId} />
      <span><strong>{student.displayName}</strong>{status && <small>{status}</small>}</span>
      <Icon name="chevronRight"/>
    </Link>
    <Link to={destination} state={back} className="agenda-session">
      <Icon name={attention ? draft ? 'pencil' : needsPlan ? 'plus' : 'chart' : student.executionId ? 'history' : 'dumbbell'} />
      <span>{action}</span>
    </Link>
  </article>
}

function DailyAgenda({ data, attention }) {
  const [params,setParams]=useSearchParams()
  const view=params.get('view')
  const showAttention=view==='attention'||(view!=='today'&&!data.today.length&&attention.length>0)
  const rows=showAttention?attention:data.today
  const [limit,setLimit]=useState(4)
  const date=new Date()
  const change=value=>{setLimit(4);setParams({view:value},{replace:true})}
  return <section className="coach-card coach-agenda" aria-labelledby="coach-agenda-title">
    <header>
      <div className="agenda-date" aria-hidden="true">
        <span>{date.toLocaleDateString(dateLocale(),{month:'short'}).replace('.','')}</span>
        <strong>{date.getDate()}</strong>
      </div>
      <div><h2 id="coach-agenda-title">Agenda de treinos</h2><time dateTime={todayISO()}>{date.toLocaleDateString(dateLocale(),{weekday:'long',day:'numeric',month:'long'})}</time></div>
    </header>
    <div className="agenda-tabs" role="group" aria-label="Agenda de treinos">
      <button aria-pressed={!showAttention} onClick={()=>change('today')}>{t('Today')} <strong>{data.todayWorkouts ?? '—'}</strong></button>
      <button aria-pressed={showAttention} onClick={()=>change('attention')}>Atenção <strong data-pending={data.attentionStudents>0}>{data.attentionStudents ?? '—'}</strong></button>
    </div>
    <div className="agenda-queue" aria-live="polite">
      {rows.slice(0,limit).map(student=><AgendaRow key={student.studentUserId} student={student} attention={showAttention}/>)}
      {!rows.length && <p className="fpp-empty-inline">{showAttention ? data.attentionStudents===0 ? t('Nenhuma pendência identificada.') : 'Não foi possível carregar a prévia das pendências.' : 'Nenhum treino previsto hoje.'}</p>}
      {!showAttention && limit<rows.length && <Button variant="tinted" onClick={()=>setLimit(n=>n+8)}>{t('Show more')}</Button>}
      {showAttention && (rows.length>0 || data.attentionStudents>0) && <Link className="agenda-all" to="/professional/students?status=attention">Ver alunos que precisam de atenção<Icon name="chevronRight"/></Link>}
    </div>
  </section>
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
  const pending = requests.items.filter(item=>!item.status || item.status==='pending')
  const total = !data ? null : requests.items.length===pending.length ? requests.total : pending.length
  return <ManagementLayout className="professional-dashboard" title={t('Área profissional')} subtitle={name ? 'Olá, ' + name : undefined} action={<Link to="/professional/profile" aria-label={t('Perfil')}><ManagementAvatar name={name} avatarRef={avatarId} /></Link>}>
    <nav className="professional-dashboard-actions" aria-label="Ações principais">
      <Link className="coach-card coach-card--accent" to="/professional/students" aria-label="Ver alunos">
        <Icon name="person2"/><span>Alunos</span>{data && <strong>{data.activeStudents ?? '—'}</strong>}
      </Link>
      <Link className="coach-card" to="/professional/invites" aria-label="Convidar aluno">
        <Icon name="personPlus"/><span>Convidar</span>
      </Link>
      <Link className="coach-card" to="/professional/invites?section=requests" aria-label="Solicitações de vínculo">
        <Icon name="envelope"/><span>Pedidos</span>{total>0 && <strong className="pending-count">{total}</strong>}
      </Link>
    </nav>
    {error && <p role="alert" className="fpp-inline-notice" data-tone="error">{error}<Button onClick={() => setRetry(value => value + 1)}>{t('Try again')}</Button></p>}
    {loading && <div className="professional-dashboard-loading coach-card" role="status">Carregando sua área profissional…</div>}
    {data && <div className="coach-board">
      <DailyAgenda data={data} attention={attention}/>
      <div className="coach-stack">
        {pending.length>0 && <section className="coach-card agenda-requests">
          <h2>Solicitações de vínculo</h2>
          {pending.slice(0,2).map(request=><Link key={request.id} className="agenda-person" to={'/professional/requests/' + request.id}>
            <ManagementAvatar name={request.displayName} avatarRef={request.avatarRef} userId={request.studentUserId} />
            <span><strong>{request.displayName}</strong><small>Aguardando resposta</small></span><Icon name="chevronRight"/>
          </Link>)}
          {total>2 && <Link className="agenda-all" to="/professional/invites?section=requests">Ver solicitações<Icon name="chevronRight"/></Link>}
        </section>}
        <section className="coach-card coach-resources">
          <h2>Planejamento</h2>
          <Link to="/professional/templates"><span className="coach-icon"><Icon name="clipboard"/></span>{t('Templates')}<Icon name="chevronRight"/></Link>
          <Link to="/professional/periodization"><span className="coach-icon"><Icon name="calendar"/></span>{t('Training cycles')}<Icon name="chevronRight"/></Link>
        </section>
        <div className="coach-card coach-followup"><ProfessionalInsightsPreview /></div>
      </div>
    </div>}
  </ManagementLayout>
}
