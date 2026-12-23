import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import Link from '../components/ManagementLink.jsx'
import { useCallback, useMemo, useState } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { t } from '../lib/i18n.js'
import { FppSkeleton } from '../components/FppFeedback.jsx'
import { professionalDate } from '../lib/professional-ux.js'
import { effectiveRoutine } from '../lib/history.js'
import { todayISO, exCount } from '../lib/format.js'
import { confirmSheet } from '../sheets.jsx'
import { Button, SearchField } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { ManagementPanel, ManagementEmpty, ManagementAvatar, ManagementStatus } from '../components/ManagementUI.jsx'
import StudentProfessionalInvite from '../components/StudentProfessionalInvite.jsx'
import useStudentManagementRequest from '../components/useStudentManagementRequest.js'
import { studentVerificationLabel } from '../components/StudentProfessionalVerification.jsx'
import './student-professionals-phone.css'
import { useStore } from '../store/useStore.js'

export function StudentConnect() {
  const { search } = useLocation()
  return <Navigate to={`/student/professionals/add${search}`} replace />
}

export default function StudentProfessionals() {
  const auth = useAuth(); const [params] = useSearchParams(); const { pathname, search } = useLocation()
  if (pathname.endsWith('/add')) return <StudentProfessionalInvite />
  if (params.has('code')) return <Navigate to={`/student/professionals/add${search}`} replace />
  return <ProfessionalsOverview key={`${auth.status}:${auth.user?.id}`} />
}

const fold = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()

function ProfessionalsOverview() {
  const [query, setQuery] = useState('')
  const training = useStore(state => state.S)
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const load = useCallback(async () => {
    const [professionals, requests, library] = await Promise.all([
      repo.studentProfessionals(),
      repo.studentLinkRequests(),
      typeof repo.planLibrary === 'function' ? repo.planLibrary().catch(() => null) : Promise.resolve(null),
    ])
    return { professionals, requests, library }
  }, [repo])
  const { data, busy, error, refresh } = useStudentManagementRequest(load, 'Não foi possível carregar seus profissionais.')
  useRelationshipRefresh(refresh)
  const needle = fold(query.trim())
  const professionals = data?.professionals.filter(person =>
    fold([person.professionalName, ...(person.specialties || [])].join(' ')).includes(needle)) || []
  const pending = data?.requests.filter(request => request.status === 'pending') || []
  const libraryItems = Array.isArray(data?.library?.items) ? data.library.items : []
  const activePlan = libraryItems.find(item => item.id === training.activeLibraryId &&
    (!training.assignedProgram?.versionId || item.version?.id === training.assignedProgram.versionId))
  const activeProfessional = activePlan?.source_type === 'professional'
    ? data?.professionals.find(person => person.professionalId === activePlan.professional_id)
    : null
  const updates = libraryItems.filter(item => item.source_type === 'professional' && item.available && item.plan_update &&
    !(item.id === training.activeLibraryId && item.version?.id === training.assignedProgram?.versionId))
  const today = effectiveRoutine(training, todayISO())
  const prescribedToday = today?.assigned && today.ex?.length && today.programVersionId &&
    today.programVersionId === training.assignedProgram?.versionId &&
    training.routines.some(routine => routine.id === today.id && routine.assigned)
  const workout = training.active || (prescribedToday ? today : null)
  const workoutUrl = training.active ? '/workout' : prescribedToday ? '/plan/r/' + encodeURIComponent(today.id) : '/plan'
  const originName = activeProfessional?.professionalName || (activePlan?.source_type === 'professional' ? activePlan.professional_name : null)
  const originVersion = activePlan?.version?.version_number
  const needsAttention = pending.length > 0 || updates.length > 0
  const cancelRequest = request => confirmSheet({
    title: t('Cancel request?'), message: request.professionalName, confirmText: t('Cancel request'),
    onConfirm: async () => { await repo.cancelLinkRequest(request.id); refresh(); return true },
  })

  return <ManagementLayout audience="student" className="student-professionals-page student-phone-workspace" title={t('Meus profissionais')} subtitle={t('Pessoas que acompanham seu treino')}>
    {error && <p role="alert" className="management-error">{error} <Button onClick={refresh}>{t('Tentar novamente')}</Button></p>}
    {busy ? <FppSkeleton label={t('Carregando…')} /> : data && <>
      {needsAttention && <ManagementPanel className="student-phone-pending student-needs-attention" title={t('Needs your attention')}>
        {updates.map(item => {
          const previous = item.plan_update?.previous_version?.version_number
          const next = item.plan_update?.next_version?.version_number ?? item.version?.version_number
          const href = item.professional_id && item.assignment_id
            ? `/student/professionals/${item.professional_id}?section=plan&material=${encodeURIComponent(item.assignment_id)}`
            : '/student/professionals/materials'
          return <article key={item.id} className="student-update-row">
            <span className="coach-icon"><Icon name="bell" /></span>
            <div>
              <h3>{t('Update from {0}', item.professional_name || t('Profissional'))}</h3>
              <p>{item.title}{previous != null && next != null ? ` · v${previous} → v${next}` : next != null ? ` · v${next}` : ''}</p>
            </div>
            <Link className="management-button management-button-primary" to={href}>{t('Open update')}</Link>
          </article>
        })}
        {pending.length > 0 && <RequestRows requests={pending} onCancel={cancelRequest} />}
      </ManagementPanel>}

      <section className="student-coach-training coach-grid" aria-label={t('Treino')}>
        <article className="coach-card coach-card--accent student-coach-active">
          <div className="student-coach-card-label">
            <span className="coach-icon"><Icon name="dumbbell" /></span>
            <span>{t(workout ? "Today's workout" : 'Plan in use')}</span>
          </div>
          <h2>{workout?.name || activePlan?.title || today?.name || t(training.assignedProgram?.versionId ? 'Treino' : 'My workouts')}</h2>
          {originName && <p>{originName}{originVersion != null ? ` · v${originVersion}` : ''}</p>}
          {!originName && activePlan && activePlan.source_type !== 'professional' && <p>{t('Source: your personal plan')}</p>}
          {prescribedToday && !training.active && <p>{exCount(today.ex.length)}</p>}
          {!workout && !activePlan && !training.assignedProgram?.versionId && <p className="muted">{t('Personal training remains available')}</p>}
          <Link className="management-button management-button-primary" to={workoutUrl}>
            {t(training.active ? 'Resume' : prescribedToday ? 'Ver treino recebido' : 'View plan')}<Icon name="chevronRight" />
          </Link>
        </article>
        <Link className="coach-card student-phone-library-link" aria-label={t('Received plans')} to="/student/professionals/materials">
          <span className="coach-icon"><Icon name="clipboard" /></span>
          <span><strong>{t('Received plans')}</strong><small>{t('Ver materiais')}</small></span>
          <Icon name="chevronRight" />
        </Link>
      </section>

      <ManagementPanel className="student-phone-directory" title={t('Profissionais vinculados ({0})', data.professionals.length)}
        action={<Link className="management-button" to="/student/professionals/add"><Icon name="personPlus" />{t('Adicionar profissional')}</Link>}>
        {data.professionals.length > 1 && <SearchField aria-label={t('Search by name or specialty')} placeholder={t('Search by name or specialty')}
          value={query} onChange={event => setQuery(event.target.value)} onClear={() => setQuery('')} />}
        {professionals.length ? <div className="student-coach-people coach-grid">{professionals.map(person => <article className="student-coach-person coach-card" key={person.professionalId}>
          <Link className="management-person-link" to={`/student/professionals/${person.professionalId}`}>
            <ManagementAvatar name={person.professionalName} avatarRef={person.avatarRef} lookupMissingAvatar={false} />
            <div className="student-phone-person-copy">
              <h3>{person.professionalName}</h3>
              {person.specialties?.length > 0 && <p>{person.specialties.join(' · ')}</p>}
              <ManagementStatus tone={person.verificationStatus === 'verified' ? 'success' : 'neutral'}>
                {t('Verificação: {0}', studentVerificationLabel(person.verificationStatus))}
              </ManagementStatus>
            </div>
            <Icon name="chevronRight" />
          </Link>
          <div className="student-coach-person-plan">
            <span>{t('Latest plan')}</span>
            <strong>{person.activeProgramTitle || (person.receivedCount > 0
              ? t(person.receivedCount === 1 ? '1 plan received' : '{0} plans received', person.receivedCount)
              : t('No plan received yet.'))}</strong>
          </div>
          <div className="student-coach-card-actions">
            <Link className="management-button management-button-primary" to={`/student/professionals/${person.professionalId}`}>{t('Open')}</Link>
            <Link to={`/student/professionals/${person.professionalId}?section=followup`}>{t('Follow-up')}</Link>
            <Link to={`/student/professionals/${person.professionalId}?section=profile`}>{t('Profile and connection')}</Link>
          </div>
        </article>)}</div> : <ManagementEmpty
          title={t(query ? 'Nenhum resultado.' : 'Você ainda não possui profissionais vinculados.')}
          description={t(query ? 'Check the name or specialty and try again.'
            : 'Ask the professional for their code, link or QR code, review their profile and send a request. The connection only starts when the professional accepts; after that, their plans appear here.')}
          action={query
            ? <Button onClick={() => setQuery('')}>{t('Clear filters')}</Button>
            : <Link className="management-button" to="/student/professionals/add">{t('Adicionar profissional')}</Link>} />}
      </ManagementPanel>

      {data.requests.some(request => request.status !== 'pending') && <details className="fpp-details-flow">
        <summary>{t('Request history')}</summary>
        <RequestRows requests={data.requests.filter(request => request.status !== 'pending')} />
      </details>}
    </>}
  </ManagementLayout>
}

function RequestRows({ requests, onCancel = undefined }) {
  return requests.map(request => <article key={request.id} className="fpp-request-row">
    <h3>{request.professionalName}</h3>
    <ManagementStatus>{request.status === 'pending' ? t('Awaiting response')
      : request.status === 'accepted' ? t('Accepted')
      : request.status === 'rejected' ? t('Rejected') : t('Cancelled')}</ManagementStatus>
    <p>{request.status === 'pending' ? t('Request sent')
      : request.status === 'accepted' ? t('Request accepted')
      : request.status === 'rejected' ? t('Request rejected') : t('Request cancelled')}</p>
    <time>{professionalDate(request.createdAt)}</time>
    {request.status === 'pending' && onCancel && <Button onClick={() => onCancel(request)}>{t('Cancel request')}</Button>}
  </article>)
}
