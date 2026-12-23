import PlanLibraryReview from '../components/training/PlanLibraryReview.jsx'
import { appErrorMessage } from '../lib/app-errors.js'
import AccountPhone from '../components/AccountPhone.jsx'
import Link from '../components/ManagementLink.jsx'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { professionalDate, statusLabel, withTimeout } from '../lib/professional-ux.js'
import { t } from '../lib/i18n.js'
import { FppSkeleton } from '../components/FppFeedback.jsx'
import { useFppAction } from '../components/useFppAction.js'
import { Button } from '../components/ui.jsx'
import ManagementLayout from '../components/ManagementLayout.jsx'
import useManagementNavVisibility from '../components/useManagementNavVisibility.js'
import { ManagementPanel, ManagementEmpty, ManagementAvatar, ManagementStatus } from '../components/ManagementUI.jsx'
import { ProfessionalSessionDetail, professionalDayLabel } from '../components/ProfessionalPrescription.jsx'
import useStudentManagementRequest from '../components/useStudentManagementRequest.js'
import { studentVerificationLabel } from '../components/StudentProfessionalVerification.jsx'
import { clearAssignedProgramFromState } from '../lib/assigned-program.js'
import { useStore } from '../store/useStore.js'
import Icon from '../components/Icon.jsx'
import './student-professionals-phone.css'

// Legacy section values keep working: summary/training -> plan,
// history -> followup, relationship -> profile.
const SECTIONS = [['plan', 'Plan'], ['followup', 'Follow-up'], ['profile', 'Profile and connection']]
const SECTION_ALIASES = { summary: 'plan', training: 'plan', history: 'followup', relationship: 'profile' }

export default function StudentProfessionalDetail() {
  const auth = useAuth(); const { professionalId } = useParams()
  return <DetailWorkspace key={`${auth.status}:${auth.user?.id}:${professionalId}`} professionalId={professionalId} />
}

function DetailWorkspace({ professionalId }) {
  const auth = useAuth(); const callerId = auth.user?.id
  const navigate = useNavigate(); const [params] = useSearchParams()
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const alive = useRef(false); const mutationPending = useRef(false); const currentQuery = useRef(params.toString()); currentQuery.current = params.toString()
  const [confirm, setConfirm] = useState(false); const [saving, setSaving] = useState(false); const [actionError, setActionError] = useState('')
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const load = useCallback(async () => {
    const detail = await repo.studentProfessionalDetail(professionalId)
    return detail?.professional?.professionalId === professionalId ? detail : null
  }, [repo, professionalId])
  const { data, busy, error, refresh } = useStudentManagementRequest(load, 'Não foi possível carregar este profissional.')
  const sectionNavRef = useManagementNavVisibility(data)
  const requested = params.get('section')
  const section = SECTIONS.some(([value]) => value === requested) ? requested : SECTION_ALIASES[requested] || 'plan'
  const sectionUrl = value => { const next = new URLSearchParams(params); next.set('section', value); next.delete('material'); return `?${next}` }
  const revoke = async () => {
    if (!data?.relationship?.id || mutationPending.current) return false
    mutationPending.current = true
    const requestQuery = currentQuery.current
    const requestScope = useStore.getState().getScopeToken()
    const revokedAssignments = new Set((data.materials || []).filter(item => item.status === 'active').map(item => item.assignmentId))
    setSaving(true); setActionError('')
    try {
      await withTimeout(repo.revokeRelationship(data.relationship.id), 10000)
      const store = useStore.getState(); const state = store.S
      const ownsState = requestScope.scope.kind === 'account' && requestScope.scope.userId === callerId && store.isScopeCurrent(requestScope)
      // Local reconciliation outlives this screen, but never its initiating account/store scope.
      if (ownsState) store.invalidateAssignedProgramReads(requestScope)
      if (ownsState && !state.activeLibraryId && state.assignedProgram?.assignmentId && revokedAssignments.has(state.assignedProgram.assignmentId)) store.replaceState(clearAssignedProgramFromState({ ...state }))
      if (!alive.current || !ownsState) return false
      return requestQuery
    }
    catch (cause) { if (alive.current) setActionError(appErrorMessage(cause, t('Não foi possível encerrar o vínculo.'))); throw cause }
    finally { mutationPending.current = false; if (alive.current) setSaving(false) }
  }
  const revokeAction = useFppAction({ onAction: revoke, onSuccess: async requestQuery => {
    if (!alive.current) return
    if (currentQuery.current === requestQuery) navigate('/student/professionals', { replace: true })
    else { setConfirm(false); await refresh() }
  } })
  if (busy || !data) return <ManagementLayout audience="student" className="student-phone-workspace" title={t('Profissional')} backTo="/student/professionals">{busy ? <FppSkeleton label={t('Carregando profissional…')} /> : <ManagementEmpty title={error || t('Profissional não encontrado.')} action={<div className="row-actions">{error && <Button onClick={refresh}>{t('Tentar novamente')}</Button>}<Link className="management-button" to="/student/professionals">{t('Voltar para meus profissionais')}</Link></div>} />}</ManagementLayout>

  const person = data.professional
  const materials = data.materials || []; const materialId = params.get('material')
  const selectedMaterial = materials.find(item => item.assignmentId === materialId)
  const sortedMaterials = [...materials].sort((a, b) => String(b.assignedAt || '').localeCompare(String(a.assignedAt || '')))
  const latest = sortedMaterials[0]
  const materialUrl = item => { const next = new URLSearchParams(params); next.set('section', 'plan'); next.set('material', item.assignmentId); return `?${next}` }
  const allMaterialsUrl = () => { const next = new URLSearchParams(params); next.set('section', 'plan'); next.delete('material'); return `?${next}` }
  const executions = data.executions || []
  const latestExecution = executions[0]
  const registration = [person.registrationType, person.registrationNumber].filter(Boolean).join(' ')

  return <ManagementLayout audience="student" className="student-professional-detail student-phone-workspace" title={person.professionalName} subtitle={t('Acompanhamento profissional')} backTo="/student/professionals">
    {actionError && <p role="alert" className="management-error">{actionError}</p>}

    <section className="coach-card student-detail-identity" aria-label={person.professionalName}>
      <ManagementAvatar name={person.professionalName} avatarRef={person.avatarRef} lookupMissingAvatar={false} />
      <div className="student-phone-person-copy">
        <h2>{person.professionalName}</h2>
        {person.specialties?.length > 0 && <p>{person.specialties.join(' · ')}</p>}
        <div className="student-detail-badges">
          <ManagementStatus tone={person.verificationStatus === 'verified' ? 'success' : 'neutral'}>
            {t('Verificação: {0}', studentVerificationLabel(person.verificationStatus))}
          </ManagementStatus>
          <ManagementStatus tone="success">{t('Vínculo ativo')}</ManagementStatus>
        </div>
      </div>
    </section>

    <nav ref={sectionNavRef} className="management-section-nav fpp-scroll-tabs professional-local-sections student-detail-tabs" aria-label={t('Detalhe do profissional')}>
      {SECTIONS.map(([value, label]) => <Link key={value} to={sectionUrl(value)} aria-current={section === value ? 'page' : undefined}>{t(label)}</Link>)}
    </nav>

    {section === 'plan' && <>
      {materialId && !selectedMaterial
        ? <p className="fpp-empty-inline" role="status">{t('This material is not available.')} <Link to={allMaterialsUrl()}>{t('Plans received from {0}', person.professionalName)}</Link></p>
        : selectedMaterial
          ? <div className="student-phone-plan-review">
              <Link className="student-phone-back-link" to={allMaterialsUrl()}><Icon name="chevronLeft" />{t('Plans received from {0}', person.professionalName)}</Link>
              <PlanLibraryReview key={selectedMaterial.assignmentId} material={selectedMaterial} repo={repo} />
            </div>
          : <>
              <ManagementPanel className="student-phone-latest-plan coach-card coach-card--accent" title={t('Latest plan')}>
                {latest ? <>
                  <h3>{latest.title}</h3>
                  <p className="student-phone-plan-meta">
                    {latest.versionNumber != null && <span>v{latest.versionNumber}</span>}
                    {latest.assignedAt && <time>{professionalDate(latest.assignedAt)}</time>}
                    {latest.status !== 'active' && <ManagementStatus>{t('Encerrado')}</ManagementStatus>}
                  </p>
                  <Link className="management-button management-button-primary" to={materialUrl(latest)}>{t('Review plan')}<Icon name="chevronRight" /></Link>
                </> : <ManagementEmpty title={t('Nenhum material recebido deste profissional.')}
                  action={<Link className="management-button" to="/student/professionals/materials">{t('Ver materiais')}</Link>} />}
              </ManagementPanel>
              {sortedMaterials.length > 1 && <ManagementPanel className="student-phone-plan-list coach-stack" title={t('Plans received from {0}', person.professionalName)}>
                {sortedMaterials.map(item => <Link className="student-phone-material-row coach-card" key={item.assignmentId} to={materialUrl(item)}>
                  <Icon name="clipboard" />
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.assignedAt ? professionalDate(item.assignedAt) : ''}{item.versionNumber != null && ` · v${item.versionNumber}`}</small>
                    <ManagementStatus>{t(item.status === 'active' ? 'Received plan' : 'Encerrado')}</ManagementStatus>
                  </span>
                  <Icon name="chevronRight" />
                </Link>)}
              </ManagementPanel>}
            </>}
    </>}

    {section === 'followup' && <ManagementPanel className="coach-card" title={t('Histórico de treinos')} description={t('Até 100 execuções recentes deste profissional.')}>
      {executions.length ? <>
        <div className="student-followup-summary">
          <p><strong>{t('{0} recent sessions with this professional', executions.length)}</strong></p>
          {latestExecution && <p className="muted">{t('Latest recorded session')}: {professionalDayLabel(latestExecution.day_key)} · {statusLabel(latestExecution.status)} · {professionalDate(latestExecution.started_at, true)}</p>}
          <Link className="student-phone-text-link" to="/progress/history">{t('View my full history')}<Icon name="chevronRight" /></Link>
        </div>
        {executions.map(item => <details className="management-material-detail" key={item.id}>
          <summary><strong>{professionalDayLabel(item.day_key)}</strong><span className="muted">{statusLabel(item.status)} · {professionalDate(item.started_at, true)}</span></summary>
          <ProfessionalSessionDetail execution={item} />
        </details>)}
      </> : <p className="muted">{t('Nenhuma execução registrada.')}</p>}
    </ManagementPanel>}

    {section === 'profile' && <>
      <ManagementPanel className="coach-card student-profile-panel" title={t('Professional information')}>
        <div className="student-detail-badges">
          <ManagementStatus tone={person.verificationStatus === 'verified' ? 'success' : 'neutral'}>
            {t('Verificação: {0}', studentVerificationLabel(person.verificationStatus))}
          </ManagementStatus>
          <ManagementStatus tone="success">{t('Vínculo ativo')}</ManagementStatus>
        </div>
        <p>{person.bio || t('O profissional ainda não adicionou uma apresentação.')}</p>
        {person.specialties?.length > 0 && <p>{person.specialties.join(' · ')}</p>}
        {person.cityRegion && <p>{person.cityRegion}</p>}
        {registration && <p>{t('Registration: {0}', registration)}</p>}
        <AccountPhone userId={person.professionalId} iconOnly />
      </ManagementPanel>

      <ManagementPanel className="coach-card student-profile-panel" title={t('Profile and connection')}>
        <p>{t('Connected since {0}', professionalDate(data.relationship.linkedAt))}</p>
        <h3>{t('What this professional can see')}</h3>
        <ul className="student-sharing-list">
          <li>{t('Basic profile details: goal, experience, height and starting weight.')}</li>
          <li>{t('Your weight and measurement history.')}</li>
          <li>{t('Sessions from the plans they prescribed. Check-ins are only shared when you share them.')}</li>
        </ul>
        <h3>{t('When you disconnect')}</h3>
        <ul className="student-sharing-list">
          <li>{t('Their active plans are ended. If their plan is in use, your personal plan comes back.')}</li>
          <li>{t('Your personal history and personal workouts are preserved.')}</li>
          <li>{t('Active follow-up ends and they stop receiving new data. A historical record of the connection period is kept.')}</li>
        </ul>
        {confirm ? <div className="danger-confirm fpp-panel-flow">
          <strong>{t('Desvincular este profissional?')}</strong>
          <Button variant="danger" intent="critical" state={revokeAction.state} disabled={saving || revokeAction.locked} onClick={revokeAction.run}
            loadingLabel={t('Desvinculando…')} successLabel={t('Vínculo encerrado')} errorLabel={t('Tentar novamente')}>{t('Confirmar')}</Button>
          <Button activation="immediate" disabled={saving || revokeAction.locked} onClick={() => setConfirm(false)}>{t('Cancelar')}</Button>
        </div> : <Button variant="ghost" disabled={saving || revokeAction.locked} onClick={() => setConfirm(true)}>{t('Desvincular')}</Button>}
      </ManagementPanel>
    </>}
  </ManagementLayout>
}
