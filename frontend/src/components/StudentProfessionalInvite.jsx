import { appErrorMessage } from '../lib/app-errors.js'
import Link from './ManagementLink.jsx'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { normalizeInviteCode, withTimeout } from '../lib/professional-ux.js'
import { t } from '../lib/i18n.js'
import { Button, TextField } from './ui.jsx'
import ManagementLayout from './ManagementLayout.jsx'
import { ManagementPanel, ManagementAvatar, ManagementStatus } from './ManagementUI.jsx'
import useStudentManagementRequest from './useStudentManagementRequest.js'
import { studentVerificationLabel } from './StudentProfessionalVerification.jsx'
import { describeSpecialty } from '../lib/professional-specialties.js'
import { FppSkeleton } from './FppFeedback.jsx'
import Icon from './Icon.jsx'
import '../views/student-professionals-phone.css'

export default function StudentProfessionalInvite({ inviteCode = undefined }) {
  const auth = useAuth(); const [params] = useSearchParams()
  const initialCode = normalizeInviteCode(inviteCode ?? params.get('code'))
  return <InviteWorkspace key={`${auth.status}:${auth.user?.id}:${initialCode}`} initialCode={initialCode} />
}

function InviteWorkspace({ initialCode }) {
  const auth = useAuth(); const navigate = useNavigate()
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const alive = useRef(false); const acceptancePending = useRef(false)
  const [code, setCode] = useState(initialCode); const [submitted, setSubmitted] = useState({ code: initialCode, revision: 0 })
  const [accepting, setAccepting] = useState(false); const [actionError, setActionError] = useState('')
  const [editingCode,setEditingCode]=useState(false)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const load = useCallback(async () => {
    if (!submitted.code) return null
    const rows = await repo.previewInvite(submitted.code)
    return { code: submitted.code, preview: rows?.[0] || null }
  }, [repo, submitted])
  const { data, busy, error, refresh } = useStudentManagementRequest(load, 'Não foi possível consultar o convite.')
  const preview = data?.code === code ? data.preview : null
  const previewInvite = event => {
    event.preventDefault(); setActionError('')
    const value = normalizeInviteCode(code)
    if (!value) { setActionError(t('Informe o código do convite.')); return }
    setCode(value); setSubmitted(previous => ({ code: value, revision: previous.revision + 1 }))
  }
  const accept = async () => {
    if (!preview || acceptancePending.current || !auth.user?.id || data.code !== code) return false
    acceptancePending.current = true
    setAccepting(true); setActionError('')
    try {
      await withTimeout(repo.requestLink(data.code), 10000)
      if (!alive.current) return false
      sessionStorage.removeItem('fpp-pending-invite')
      return true
    } catch (cause) { if (alive.current) setActionError(appErrorMessage(cause, t('Não foi possível enviar a solicitação. O código pode ter expirado.'))); throw cause }
    finally { acceptancePending.current = false; if (alive.current) setAccepting(false) }
  }
  const invalid=!busy&&data&&data.code===code&&!preview
  const codeForm=<form onSubmit={previewInvite} className="management-invite-form fpp-form-stack"><label htmlFor="student-invite-code">{t('Código do profissional')}</label><p id="student-invite-code-help" className="management-help">{t('Digite o código recebido e confira o perfil antes de vincular.')}</p><TextField id="student-invite-code" aria-describedby="student-invite-code-help" aria-invalid={invalid||undefined} placeholder={t('Ex.: A1B2C3D4E5')} autoComplete="off" autoCapitalize="characters" spellCheck={false} enterKeyHint="go" value={code} disabled={accepting || !auth.user?.id} onChange={event => { setCode(normalizeInviteCode(event.target.value)); setSubmitted({ code: '', revision: submitted.revision + 1 }); setActionError('') }} /><div className="row-actions fpp-spaced-actions"><Button variant="primary" type="submit" disabled={busy || accepting || !auth.user?.id}>{t('Continuar')}</Button><Link className="management-button" to="/student/professionals">{t('Cancelar')}</Link></div></form>
  return <ManagementLayout audience="student" className="student-invite-page fpp-screen-invite student-phone-workspace" title={t('Adicionar profissional')} subtitle={t('Confira o perfil antes de solicitar vínculo')} backTo="/student/professionals">
    {(error || actionError) && <p role="alert" className="management-error">{error || actionError}{error && auth.user?.id && <Button disabled={accepting} onClick={refresh}>{t('Tentar novamente')}</Button>}</p>}
    {preview&&<ManagementPanel className="student-phone-invite-preview coach-card coach-card--accent" title={t('Confira antes de vincular')}><div className="management-person-strip student-phone-identity"><ManagementAvatar name={preview.professional_name} avatarRef={preview.avatar_ref} lookupMissingAvatar={false}/><div><h2>{preview.professional_name}</h2>{preview.specialties?.length>0&&<p className="muted">{preview.specialties.map(value=>{const described=describeSpecialty(value);return described.kind==='teaching'?`${t('Lecionar')}: ${described.label}`:described.label}).join(' · ')}</p>}<ManagementStatus tone={preview.verification_status==='verified'?'success':'neutral'}>{t('Verificação: {0}',studentVerificationLabel(preview.verification_status))}</ManagementStatus></div></div>{preview.bio&&<p className="student-invite-bio">{preview.bio}</p>}<div className="student-phone-invite-action"><Button variant="primary" intent="primary" disabled={accepting||busy} onAction={accept} onSuccess={()=>{if(alive.current)navigate('/student/professionals?request=pending',{replace:true})}} loadingLabel={t('Solicitando…')} errorLabel={t('Tentar novamente')}>{t('Solicitar vínculo')}</Button><Link to="/student/professionals">{t('Cancelar')}</Link></div></ManagementPanel>}
    {preview||editingCode?<details className="student-phone-code-editor coach-card" open={editingCode} onToggle={event=>{if(event.currentTarget.open!==editingCode)setEditingCode(event.currentTarget.open)}}><summary><Icon name="link"/><span>{t('Código do convite')}<small>{data?.code||code}</small></span></summary>{codeForm}</details>:<ManagementPanel className="student-phone-code-entry coach-card" title={t('Código do convite')}>{codeForm}</ManagementPanel>}
    <ManagementPanel className="coach-card student-invite-steps" title={t('How the connection works')}><ol className="student-sharing-list"><li>{t('Review who the professional is before requesting.')}</li><li>{t('When you request, the professional receives it and decides whether to accept.')}</li><li>{t('The connection only starts after acceptance. Only then can they send plans and follow your training.')}</li></ol></ManagementPanel>
    {busy && <FppSkeleton label={t('Consultando convite…')} rows={2} />}
    {!busy && data && !preview && data.code === code && <ManagementPanel className="coach-card" title={t('Convite indisponível')}><p role="alert">{t('Convite inválido ou expirado.')}</p><p className="muted">{t('Peça um novo código ao profissional.')}</p></ManagementPanel>}
  </ManagementLayout>
}
