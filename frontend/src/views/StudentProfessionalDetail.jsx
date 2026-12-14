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
import {  ProfessionalSessionDetail, professionalDayLabel } from '../components/ProfessionalPrescription.jsx'
import useStudentManagementRequest from '../components/useStudentManagementRequest.js'
import { studentVerificationLabel } from '../components/StudentProfessionalVerification.jsx'
import { clearAssignedProgramFromState } from '../lib/assigned-program.js'
import { useStore } from '../store/useStore.js'

const SECTIONS = [['summary', 'Overview'], ['training', 'Treino'], ['history', 'Histórico'], ['relationship', 'Vínculo']]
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
  const section = SECTIONS.some(([value]) => value === params.get('section')) ? params.get('section') : 'summary'
  const sectionUrl = value => { const next = new URLSearchParams(params); next.set('section', value); return `?${next}` }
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
  if (busy || !data) return <ManagementLayout audience="student" title={t('Profissional')} backTo="/student/professionals">{busy ? <FppSkeleton label={t('Carregando profissional…')} /> : <ManagementEmpty title={error || t('Profissional não encontrado.')} action={<div className="row-actions">{error && <Button onClick={refresh}>{t('Tentar novamente')}</Button>}<Link className="management-button" to="/student/professionals">{t('Voltar para meus profissionais')}</Link></div>} />}</ManagementLayout>
  const person = data.professional
  const materials = data.materials || []; const materialId = params.get('material')
  const selectedMaterial = materials.find(item => item.assignmentId === materialId)
  const displayed = materialId ? selectedMaterial ? [selectedMaterial] : [] : materials
  return <ManagementLayout audience="student" className="student-professional-detail" title={t('Perfil profissional')} subtitle={t('Acompanhamento profissional')} backTo="/student/professionals">
    {actionError && <p role="alert" className="management-error">{actionError}</p>}
    <div className="management-person-strip"><ManagementAvatar name={person.professionalName} avatarRef={person.avatarRef} lookupMissingAvatar={false} /><div><strong>{person.professionalName}</strong>{person.specialties?.length > 0 && <p className="muted">{person.specialties.join(' · ')}</p>}</div><ManagementStatus tone="success">{t('Vínculo ativo')}</ManagementStatus></div>
    <nav ref={sectionNavRef} className="management-section-nav fpp-scroll-tabs professional-local-sections" aria-label={t('Detalhe do profissional')}>{SECTIONS.map(([value, label]) => <Link key={value} to={sectionUrl(value)} aria-current={section === value ? 'page' : undefined}>{t(label)}</Link>)}</nav>
    {['summary','training'].includes(section)&&<>
      {materialId&&!selectedMaterial?<p role="status">{t('Material não encontrado nesta janela recente.')}</p>:<>
       {displayed.length?((materialId||section==='training')?displayed:[...displayed].sort((a,b)=>String(b.assignedAt).localeCompare(String(a.assignedAt))).slice(0,1)).map(item=><PlanLibraryReview key={item.assignmentId} material={item} repo={repo}/>):<p>{t('Nenhum material recebido deste profissional.')}</p>}
       {section==='summary'&&displayed.length>1&&<Link to={sectionUrl('training')}>{t('View sent versions')}</Link>}
      </>}
      <details className="management-professional-info"><summary>{t('Professional information')}</summary><p>{person.bio||t('O profissional ainda não adicionou uma apresentação.')}</p><p>{person.cityRegion}</p><p>{[person.registrationType,person.registrationNumber].filter(Boolean).join(' ')}</p><p>{studentVerificationLabel(person.verificationStatus)}</p><AccountPhone userId={person.professionalId} iconOnly/></details>
    </>}
    {section === 'history' && <ManagementPanel title={t('Histórico de treinos')} description={t('Até 100 execuções recentes deste profissional.')}>
      {data.executions?.length ? data.executions.map(item => <details className="management-material-detail" key={item.id}><summary><strong>{professionalDayLabel(item.day_key)}</strong><span className="muted">{statusLabel(item.status)} · {professionalDate(item.started_at, true)}</span></summary><ProfessionalSessionDetail execution={item} /></details>) : <p className="muted">{t('Nenhuma execução registrada.')}</p>}
    </ManagementPanel>}
    {section === 'relationship' && <ManagementPanel title={t('Vínculo')}><p>{t('Desde {0}', professionalDate(data.relationship.linkedAt))}</p><p>{t('Vínculo ativo')}</p><p className="muted">{t('Desvincular encerra os programas deste profissional. Seu histórico pessoal é preservado.')}</p>{confirm ? <div className="danger-confirm fpp-panel-flow"><strong>{t('Desvincular este profissional?')}</strong><Button variant="danger" intent="critical" state={revokeAction.state} disabled={saving || revokeAction.locked} onClick={revokeAction.run} loadingLabel={t('Desvinculando…')} successLabel={t('Vínculo encerrado')} errorLabel={t('Tentar novamente')}>{t('Confirmar')}</Button><Button activation="immediate" disabled={saving || revokeAction.locked} onClick={() => setConfirm(false)}>{t('Cancelar')}</Button></div> : <Button variant="ghost" disabled={saving || revokeAction.locked} onClick={() => setConfirm(true)}>{t('Desvincular')}</Button>}</ManagementPanel>}
  </ManagementLayout>
}
