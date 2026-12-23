import { appErrorMessage } from '../lib/app-errors.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { professionalDate } from '../lib/professional-ux.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { ManagementAvatar, ManagementPanel, ManagementStatus } from '../components/ManagementUI.jsx'
import { Button } from '../components/ui.jsx'
import { useFppAction } from '../components/useFppAction.js'
import Icon from '../components/Icon.jsx'
import Link from '../components/ManagementLink.jsx'
import './professional-invite-flow.css'

export default function ProfessionalLinkRequestPage() {
 const { requestId } = useParams(), { user } = useAuth()
 return <RequestProfile key={`${user?.id}:${requestId}`} requestId={requestId} />
}

function RequestProfile({ requestId }) {
 const nav = useNavigate()
 const [params] = useSearchParams()
 const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
 const [request, setRequest] = useState(null), [error, setError] = useState(''), [retry, setRetry] = useState(0)
 const decision = useRef(false), [deciding, setDeciding] = useState(false), [accepted, setAccepted] = useState(false)
 useEffect(() => {
  let alive = true
  repo.linkRequestDetail(requestId).then(value => { if (alive) { setRequest(value); setError('') } }).catch((failure) => { if (alive) setError(appErrorMessage(failure, 'Não foi possível carregar a solicitação.')) })
  return () => { alive = false }
 }, [repo, requestId, retry])
 const resolve = async accept => {
  if (decision.current || request?.status !== 'pending') return false
  decision.current = true; setDeciding(true); setError('')
  try { return await (accept ? repo.acceptLinkRequest(requestId) : repo.rejectLinkRequest(requestId)) }
  catch (cause) { decision.current = false; setDeciding(false); setError(appErrorMessage(cause, 'Não foi possível responder à solicitação. Tente novamente.')); throw cause }
 }
 // Accepting ends in the next step of the work, not back at the list:
 // build the student's plan or open the student. Rejecting returns to Pedidos.
 const onAcceptSuccess = () => {
  window.dispatchEvent(new Event('professional-relationship-changed'))
  setAccepted(true)
  setRequest(current => current ? { ...current, status: 'accepted' } : current)
 }
 const onRejectSuccess = () => { window.dispatchEvent(new Event('professional-relationship-changed')); nav('/professional/invites?section=requests', { replace: true }) }
 const accept = useFppAction({ onAction: () => resolve(true), onSuccess: onAcceptSuccess })
 const reject = useFppAction({ onAction: () => resolve(false), onSuccess: onRejectSuccess })
 const rawPage = Number(params.get('requestPage') || 1)
 const page = Number.isSafeInteger(rawPage) && rawPage > 1 ? rawPage : 1
 const history = params.get('from')==='history' || (!accepted && request && request.status!=='pending')
 const backTo = `/professional/invites?section=requests${history ? `&requestStatus=history${page>1?`&requestPage=${page}`:''}` : ''}`
 return <ManagementLayout className="professional-link-request" title="Pedido de vínculo" subtitle={accepted ? 'Vínculo aceito. Monte o plano ou abra o aluno.' : 'Confira o perfil e escolha como responder.'} backTo={backTo}>
  {error && <p role="alert" className="fpp-inline-notice" data-tone="error">{error}{!request && <Button onClick={() => setRetry(value => value + 1)}>Tentar novamente</Button>}</p>}
  {!request && !error && <p role="status">Carregando solicitação…</p>}
  {request && <ManagementPanel className="coach-card invite-request-detail" title="Perfil da solicitação">
   <div className="management-person-strip"><ManagementAvatar name={request.displayName} avatarRef={request.avatarRef} userId={request.studentUserId} /><div><h2>{request.displayName}</h2><p>Solicitado em {professionalDate(request.createdAt)}</p></div><ManagementStatus>{({ pending: 'Aguardando resposta', accepted: 'Aceito', rejected: 'Recusado', cancelled: 'Cancelado' })[request.status]}</ManagementStatus></div>
   <div className="invite-request-explanation"><span className="coach-icon"><Icon name="person2"/></span><p>O acompanhamento começa após o aceite do vínculo. Aceite apenas se reconhecer este aluno.</p></div>
   {request.resolvedAt && <p className="invite-request-resolved">Respondido em {professionalDate(request.resolvedAt)}</p>}
   {request.status === 'accepted' && request.studentUserId ? <div className="invite-request-decision invite-request-next">
    <h3>{accepted ? 'Vínculo aceito' : 'Aluno vinculado'}</h3>
    <p>{request.displayName} já faz parte do seu acompanhamento. O próximo passo é montar o plano de treino.</p>
    <div className="row-actions fpp-spaced-actions" role="group" aria-label="Próximo passo">
     <Link className="management-button management-button-primary" to={'/professional/students/' + encodeURIComponent(request.studentUserId) + '/plan'}>Montar plano</Link>
     <Link className="management-button" to={'/professional/students/' + encodeURIComponent(request.studentUserId)}>Ver aluno</Link>
    </div>
   </div> : request.status === 'pending' ? <div className="invite-request-decision"><h3>Responder ao pedido</h3><p>Ao aceitar, o aluno passa a fazer parte do seu acompanhamento.</p><div className="row-actions fpp-spaced-actions" role="group" aria-label="Responder à solicitação">
    <Button variant="primary" state={accept.state} disabled={deciding || accept.locked || reject.locked} onClick={accept.run} loadingLabel="Aceitando…" successLabel="Aceito" errorLabel="Tentar novamente">Aceitar</Button>
    <Button variant="danger" state={reject.state} disabled={deciding || accept.locked || reject.locked} onClick={reject.run} loadingLabel="Recusando…" successLabel="Recusado" errorLabel="Tentar novamente">Recusar</Button>
   </div></div> : <p className="invite-request-resolved">Esta solicitação já foi encerrada.</p>}
   <Link className="management-button" to={backTo}>Voltar aos pedidos</Link>
  </ManagementPanel>}
 </ManagementLayout>
}
