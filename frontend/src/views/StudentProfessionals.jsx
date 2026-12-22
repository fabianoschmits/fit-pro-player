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


import { confirmSheet } from '../sheets.jsx'
import { Button, SearchField } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { ManagementPanel, ManagementEmpty, ManagementAvatar, ManagementStatus } from '../components/ManagementUI.jsx'
import StudentProfessionalInvite from '../components/StudentProfessionalInvite.jsx'
import useStudentManagementRequest from '../components/useStudentManagementRequest.js'
import './student-professionals-phone.css'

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
  const [query,setQuery]=useState('')
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const load = useCallback(async () => { const [professionals, requests] = await Promise.all([repo.studentProfessionals(), repo.studentLinkRequests()]); return { professionals, requests } }, [repo])
  const { data, busy, error, refresh } = useStudentManagementRequest(load, 'Não foi possível carregar seus profissionais.')
  useRelationshipRefresh(refresh)
  const professionals=data?.professionals.filter(person=>[person.professionalName,...(person.specialties || [])].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) || []
  const pending=data?.requests.filter(request=>request.status==='pending') || []
  return <ManagementLayout audience="student" className="student-professionals-page student-phone-workspace" title={t('Meus profissionais')} subtitle={t('Pessoas que acompanham seu treino')} action={<Link className="management-button management-button-primary" to="/student/professionals/add"><Icon name="personPlus"/>{t('Adicionar profissional')}</Link>}>
    {error && <p role="alert" className="management-error">{error} <Button onClick={refresh}>{t('Tentar novamente')}</Button></p>}
    {busy ? <FppSkeleton label={t('Carregando…')} /> : data && <>
      <div className="student-phone-shortcuts"><Link className="student-phone-library-link" aria-label={t('Received plans')} to="/student/professionals/materials"><Icon name="clipboard"/><span><strong>{t('Received plans')}</strong><small>{t('Ver materiais')}</small></span><Icon name="chevronRight"/></Link><Link className="student-phone-personal-link" to="/plan">{t('View plan')}<Icon name="chevronRight"/></Link></div>
      {pending.length>0&&<ManagementPanel className="student-phone-pending" title={t('Pending requests')}><RequestRows requests={pending} onCancel={request => confirmSheet({ title: t('Cancel request?'), message: request.professionalName, confirmText: t('Cancel request'), onConfirm: async () => { await repo.cancelLinkRequest(request.id); refresh(); return true } })}/></ManagementPanel>}
      <ManagementPanel className="student-phone-directory" title={t('Profissionais vinculados ({0})', data.professionals.length)}>
        {data.professionals.length>3&&<SearchField aria-label={t('Buscar por nome')} placeholder={t('Buscar por nome')} value={query} onChange={event=>setQuery(event.target.value)} onClear={()=>setQuery('')}/>}
        {professionals.length ? <div className="management-person-list">{professionals.map(person => <Link className="management-person-link" to={`/student/professionals/${person.professionalId}`} key={person.professionalId}>
        <ManagementAvatar name={person.professionalName} avatarRef={person.avatarRef} lookupMissingAvatar={false} /><div className="student-phone-person-copy"><h3>{person.professionalName}</h3>{person.specialties?.length > 0 && <p className="muted">{person.specialties.join(' · ')}</p>}{person.activeProgramTitle&&<p>{t('Received plan')}: {person.activeProgramTitle}</p>}<small data-empty={!Number.isSafeInteger(person.receivedCount)||undefined}>{t('Received plans')}: {Number.isSafeInteger(person.receivedCount)?person.receivedCount:t('Not recorded')}</small></div><Icon name="chevronRight"/><ManagementStatus tone="success">{t('Vínculo ativo')}</ManagementStatus>
      </Link>)}</div> : <ManagementEmpty title={t(query?'Nenhum resultado.':'Você ainda não possui profissionais vinculados.')} description={t(query?'Buscar por nome':'Use o convite recebido para começar o acompanhamento.')} action={query?<Button onClick={()=>setQuery('')}>{t('Clear filters')}</Button>:<Link className="management-button" to="/student/professionals/add">{t('Adicionar profissional')}</Link>} />}</ManagementPanel>
      {data.requests.some(request=>request.status!=='pending')&&<details className="fpp-details-flow"><summary>Histórico de solicitações</summary><RequestRows requests={data.requests.filter(request=>request.status!=='pending')}/></details>}

    </>}
  </ManagementLayout>
}

function RequestRows({requests,onCancel=undefined}) {return requests.map(request=><article key={request.id} className="fpp-request-row"><h3>{request.professionalName}</h3><ManagementStatus>{request.status==='pending'?'Aguardando resposta':request.status==='accepted'?'Aceito':request.status==='rejected'?'Recusado':'Cancelado'}</ManagementStatus><p>{request.status==='pending'?'Solicitação enviada':request.status==='accepted'?'Solicitação aceita':request.status==='rejected'?'Solicitação recusada':'Solicitação cancelada'}</p><time>{professionalDate(request.createdAt)}</time>{request.status==='pending'&&onCancel&&<Button onClick={()=>onCancel(request)}>{t('Cancel request')}</Button>}</article>)}
