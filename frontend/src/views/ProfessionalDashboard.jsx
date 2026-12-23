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

// Hoje is a work queue, not a menu: decisions first, then the day's sessions
// and the students waiting on the professional. Each block loads on its own,
// so one failing source never blanks the others.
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

function BlockError({ message, onRetry }) {
  return <p role="alert" className="fpp-inline-notice" data-tone="error">{message}<Button onClick={onRetry}>{t('Try again')}</Button></p>
}

function DailyAgenda({ data, attention, summaryError, attentionError, summaryLoading, attentionLoading, onRetry }) {
  const [params,setParams]=useSearchParams()
  const view=params.get('view')
  const showAttention=view==='attention'||(view!=='today'&&!data.today.length&&attention.length>0)
  const rows=showAttention?attention:data.today
  const [limit,setLimit]=useState(4)
  const date=new Date()
  const change=value=>{setLimit(4);setParams({view:value},{replace:true})}
  const blockError=showAttention?attentionError:summaryError
  return <section className="coach-card coach-agenda" aria-labelledby="coach-agenda-title">
    <header>
      <div className="agenda-date" aria-hidden="true">
        <span>{date.toLocaleDateString(dateLocale(),{month:'short'}).replace('.','')}</span>
        <strong>{date.getDate()}</strong>
      </div>
      <div><h2 id="coach-agenda-title">Fila de trabalho</h2><time dateTime={todayISO()}>{date.toLocaleDateString(dateLocale(),{weekday:'long',day:'numeric',month:'long'})}</time></div>
    </header>
    <div className="agenda-tabs" role="group" aria-label="Fila de trabalho">
      <button aria-pressed={!showAttention} onClick={()=>change('today')}>{t('Today')} <strong>{data.todayWorkouts ?? '—'}</strong></button>
      <button aria-pressed={showAttention} onClick={()=>change('attention')}>Atenção <strong data-pending={data.attentionStudents>0}>{data.attentionStudents ?? '—'}</strong></button>
    </div>
    <p className="agenda-queue-note">{showAttention
      ? 'Rascunhos não enviados, alunos sem plano e acompanhamentos para revisar.'
      : 'Treinos previstos para hoje, na ordem da sua agenda.'}</p>
    <div className="agenda-queue" aria-live="polite">
      {rows.slice(0,limit).map(student=><AgendaRow key={student.studentUserId} student={student} attention={showAttention}/>)}
      {!rows.length && (blockError
        ? <BlockError message={blockError} onRetry={onRetry}/>
        : (showAttention ? attentionLoading : summaryLoading)
          ? <p className="fpp-empty-inline" role="status">{showAttention ? 'Carregando pendências…' : 'Carregando treinos de hoje…'}</p>
          : <p className="fpp-empty-inline">{showAttention ? data.attentionStudents===0 ? t('Nenhuma pendência identificada.') : 'Não foi possível carregar a prévia das pendências.' : 'Nenhum treino previsto hoje.'}</p>)}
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
  const [summary, setSummary] = useState(null)
  const [attentionPage, setAttentionPage] = useState(null)
  const [requests, setRequests] = useState(null)
  const [errors, setErrors] = useState(/** @type {Record<string,string>} */ ({}))
  const [summaryLoading, setSummaryLoading] = useState(true)
  const [retry, setRetry] = useState(0)
  useRelationshipRefresh(() => setRetry(value => value + 1))
  useEffect(() => {
    let alive = true
    setSummary(null); setAttentionPage(null); setRequests(null); setErrors({}); setSummaryLoading(true)
    const fail = (block, fallback) => failure => { if (alive) setErrors(current => ({ ...current, [block]: appErrorMessage(failure, fallback) })) }
    repo.dashboardSummary({ localDate: todayISO(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone })
      .then(value => { if (alive) setSummary(value) })
      .catch(fail('summary', 'Não foi possível carregar os treinos de hoje.'))
      .finally(() => { if (alive) setSummaryLoading(false) })
    repo.studentPage({ status: 'attention', limit: 10 })
      .then(value => { if (alive) setAttentionPage(value) })
      .catch(fail('attention', 'Não foi possível carregar os alunos que precisam de atenção.'))
    repo.linkRequests()
      .then(value => { if (alive) setRequests(value) })
      .catch(fail('requests', 'Não foi possível carregar os pedidos de vínculo.'))
    return () => { alive = false }
  }, [repo, user?.id, retry])
  const onRetry = () => setRetry(value => value + 1)
  const attention = attentionPage?.items || []
  const data = {
    today: summary?.today || [],
    todayWorkouts: summary?.todayWorkouts,
    attentionStudents: attentionPage && Number.isSafeInteger(attentionPage.total) && attentionPage.total >= 0 ? attentionPage.total : null,
  }
  const pending = (requests?.items || []).filter(item=>!item.status || item.status==='pending')
  const total = !requests ? null : requests.items.length===pending.length ? requests.total : pending.length
  const agendaReady = Boolean(summary || attentionPage || errors.summary || errors.attention)
  return <ManagementLayout className="professional-dashboard" title={t('Today')} subtitle={name ? 'Olá, ' + name : undefined} action={<Link to="/professional/profile" aria-label={t('Perfil')}><ManagementAvatar name={name} avatarRef={avatarId} /></Link>}>
    <nav className="professional-dashboard-actions" aria-label="Ações principais">
      <Link className="coach-card coach-card--accent" to="/professional/students" aria-label="Ver alunos">
        <Icon name="person2"/><span>Alunos</span>{summary && <strong>{summary.activeStudents ?? '—'}</strong>}
      </Link>
      <Link className="coach-card" to="/professional/invites" aria-label="Convidar aluno">
        <Icon name="personPlus"/><span>Convidar</span>
      </Link>
      <Link className="coach-card" to="/professional/invites?section=requests" aria-label="Pedidos de vínculo">
        <Icon name="envelope"/><span>Pedidos</span>{total>0 && <strong className="pending-count">{total}</strong>}
      </Link>
    </nav>
    {summaryLoading && !summary && <div className="professional-dashboard-loading coach-card" role="status">Carregando sua área profissional…</div>}
    <div className="coach-board">
      {agendaReady
        ? <DailyAgenda data={data} attention={attention} summaryError={errors.summary} attentionError={errors.attention} summaryLoading={summaryLoading} attentionLoading={!attentionPage && !errors.attention} onRetry={onRetry}/>
        : <section className="coach-card coach-agenda" aria-busy="true"><h2>Fila de trabalho</h2><p role="status">Carregando sua fila…</p></section>}
      <div className="coach-stack">
        {(pending.length>0 || errors.requests) && <section className="coach-card agenda-requests">
          <h2>Pedidos para decidir</h2>
          {errors.requests && !pending.length && <BlockError message={errors.requests} onRetry={onRetry}/>}
          {pending.slice(0,2).map(request=><Link key={request.id} className="agenda-person" to={'/professional/requests/' + request.id}>
            <ManagementAvatar name={request.displayName} avatarRef={request.avatarRef} userId={request.studentUserId} />
            <span><strong>{request.displayName}</strong><small>Aguardando resposta</small></span><Icon name="chevronRight"/>
          </Link>)}
          {total>2 && <Link className="agenda-all" to="/professional/invites?section=requests">Ver pedidos<Icon name="chevronRight"/></Link>}
        </section>}
        <section className="coach-card coach-resources">
          <h2>Planejamento</h2>
          <Link to="/professional/templates"><span className="coach-icon"><Icon name="clipboard"/></span>{t('Templates')}<Icon name="chevronRight"/></Link>
          <Link to="/professional/periodization"><span className="coach-icon"><Icon name="calendar"/></span>{t('Training cycles')}<Icon name="chevronRight"/></Link>
        </section>
        <div className="coach-card coach-followup"><ProfessionalInsightsPreview /></div>
      </div>
    </div>
  </ManagementLayout>
}
