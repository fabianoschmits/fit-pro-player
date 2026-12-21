import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import Link from '../components/ManagementLink.jsx'
import { useCallback, useMemo } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { t } from '../lib/i18n.js'
import { FppSkeleton } from '../components/FppFeedback.jsx'
import { professionalDate } from '../lib/professional-ux.js'


import { confirmSheet } from '../sheets.jsx'
import { Button } from '../components/ui.jsx'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { ManagementPanel, ManagementEmpty, ManagementAvatar, ManagementStatus } from '../components/ManagementUI.jsx'
import PlanLibrary from '../components/training/PlanLibrary.jsx'
import StudentProfessionalInvite from '../components/StudentProfessionalInvite.jsx'
import useStudentManagementRequest from '../components/useStudentManagementRequest.js'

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

function ProfessionalsOverview() {


  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const load = useCallback(async () => { const [professionals, requests] = await Promise.all([repo.studentProfessionals(), repo.studentLinkRequests()]); return { professionals, requests } }, [repo])
  const { data, busy, error, refresh } = useStudentManagementRequest(load, 'Não foi possível carregar seus profissionais.')
  useRelationshipRefresh(refresh)
  return <ManagementLayout audience="student" className="student-professionals-page" title={t('Meus profissionais')} subtitle={t('Pessoas que acompanham seu treino')} action={<Link className="management-button management-button-primary" to="/student/professionals/add">{t('Adicionar profissional')}</Link>}>
    {error && <p role="alert" className="management-error">{error} <Button onClick={refresh}>{t('Tentar novamente')}</Button></p>}
    {busy ? <FppSkeleton label={t('Carregando…')} /> : data && <>
      <PlanLibrary variant="received"/>
      <ManagementPanel title={t('Profissionais vinculados ({0})', data.professionals.length)}>{data.professionals.length ? <div className="management-person-list">{data.professionals.map(person => <Link className="management-person-link" to={`/student/professionals/${person.professionalId}`} key={person.professionalId}>
        <ManagementAvatar name={person.professionalName} avatarRef={person.avatarRef} lookupMissingAvatar={false} /><div><h3>{person.professionalName}</h3>{person.specialties?.length > 0 && <p className="muted">{person.specialties.join(' · ')}</p>}<p>{t('Received plans')}: {person.receivedCount || 0}</p>{person.activeProgramTitle&&<p>{t('Received plan')}: {person.activeProgramTitle}</p>}<small className="muted">{t('Desde {0}', professionalDate(person.linkedAt))}</small></div><ManagementStatus tone="success">{t('Vínculo ativo')}</ManagementStatus>
      </Link>)}</div> : <ManagementEmpty title={t('Você ainda não possui profissionais vinculados.')} description={t('Use o convite recebido para começar o acompanhamento.')} action={<Link className="management-button" to="/student/professionals/add">{t('Adicionar profissional')}</Link>} />}</ManagementPanel>
      {data.requests.some(request=>request.status==='pending')&&<ManagementPanel title="Solicitações pendentes"><RequestRows requests={data.requests.filter(request=>request.status==='pending')} onCancel={request => confirmSheet({ title: t('Cancel request?'), message: request.professionalName, confirmText: t('Cancel request'), onConfirm: async () => { await repo.cancelLinkRequest(request.id); refresh(); return true } })}/></ManagementPanel>}
      {data.requests.some(request=>request.status!=='pending')&&<details className="fpp-details-flow"><summary>Histórico de solicitações</summary><RequestRows requests={data.requests.filter(request=>request.status!=='pending')}/></details>}

      <Link className="management-shortcut" aria-label={t('Ver materiais')} to="/student/professionals/materials"><span><strong>{t('Ver materiais')}</strong><small>{t('Programas e prescrições dos seus profissionais')}</small></span><span aria-hidden="true">›</span></Link>
    </>}
  </ManagementLayout>
}

function RequestRows({requests,onCancel=undefined}) {return requests.map(request=><article key={request.id} className="fpp-request-row"><h3>{request.professionalName}</h3><ManagementStatus>{request.status==='pending'?'Aguardando resposta':request.status==='accepted'?'Aceito':request.status==='rejected'?'Recusado':'Cancelado'}</ManagementStatus><p>{request.status==='pending'?'Solicitação enviada':request.status==='accepted'?'Solicitação aceita':request.status==='rejected'?'Solicitação recusada':'Solicitação cancelada'}</p><time>{professionalDate(request.createdAt)}</time>{request.status==='pending'&&onCancel&&<Button onClick={()=>onCancel(request)}>{t('Cancel request')}</Button>}</article>)}
