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

function ProfessionalsOverview() {
  const [query,setQuery]=useState('')
  const training=useStore(state=>state.S)
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const load = useCallback(async () => { const [professionals, requests,library] = await Promise.all([repo.studentProfessionals(), repo.studentLinkRequests(),typeof repo.planLibrary==='function'?repo.planLibrary().catch(()=>null):Promise.resolve(null)]); return { professionals, requests,library } }, [repo])
  const { data, busy, error, refresh } = useStudentManagementRequest(load, 'Não foi possível carregar seus profissionais.')
  useRelationshipRefresh(refresh)
  const professionals=data?.professionals.filter(person=>[person.professionalName,...(person.specialties || [])].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) || []
  const pending=data?.requests.filter(request=>request.status==='pending') || []
  const libraryItems=Array.isArray(data?.library?.items)?data.library.items:[]
  const activePlan=libraryItems.find(item=>item.id===training.activeLibraryId&&(!training.assignedProgram?.versionId||item.version?.id===training.assignedProgram.versionId))
  const activeProfessional=activePlan?.source_type==='professional'?data?.professionals.find(person=>person.professionalId===activePlan.professional_id):null
  const updates=libraryItems.filter(item=>item.source_type==='professional'&&item.available&&item.plan_update&&!(item.id===training.activeLibraryId&&item.version?.id===training.assignedProgram?.versionId))
  const today = effectiveRoutine(training, todayISO())
  const prescribedToday = today?.assigned && today.ex?.length && today.programVersionId &&
    today.programVersionId === training.assignedProgram?.versionId &&
    training.routines.some(routine => routine.id === today.id && routine.assigned)
  const workout = training.active || (prescribedToday ? today : null)
  const workoutUrl = training.active ? '/workout' : prescribedToday ? '/plan/r/' + encodeURIComponent(today.id) : '/plan'
  return <ManagementLayout audience="student" className="student-professionals-page student-phone-workspace" title={t('Meus profissionais')} subtitle={t('Pessoas que acompanham seu treino')}>
    {error && <p role="alert" className="management-error">{error} <Button onClick={refresh}>{t('Tentar novamente')}</Button></p>}
    {busy ? <FppSkeleton label={t('Carregando…')} /> : data && <>
      <section className="student-coach-training coach-grid" aria-label={t('Treino')}>
        <article className="coach-card coach-card--accent student-coach-active">
          <div className="student-coach-card-label">
            <span className="coach-icon"><Icon name="dumbbell"/></span>
            <span>{t(workout ? 'Today' : 'Plan in use')}</span>
          </div>
          <h2>{workout?.name || activePlan?.title || today?.name || t(training.assignedProgram?.versionId ? 'Treino' : 'My workouts')}</h2>
          {activeProfessional && !training.active && <p>{activeProfessional.professionalName}</p>}
          {prescribedToday && !training.active && <p>{exCount(today.ex.length)}</p>}
          {!workout && !activePlan && !training.assignedProgram?.versionId && <p className="muted">{t('Personal training remains available')}</p>}
          <Link className="management-button management-button-primary" to={workoutUrl}>
            {t(training.active ? 'Resume' : prescribedToday ? 'Ver treino recebido' : 'View plan')}<Icon name="chevronRight"/>
          </Link>
        </article>
        <Link className={`coach-card student-phone-library-link${updates.length?' student-coach-update':''}`} aria-label={t('Received plans')} to="/student/professionals/materials">
          <span className="coach-icon"><Icon name={updates.length?'bell':'clipboard'}/></span>
          <span><strong>{t(updates.length?'New update available':'Received plans')}</strong><small>{t('Ver materiais')}</small></span>
          <Icon name="chevronRight"/>
        </Link>
      </section>
      {pending.length>0&&<ManagementPanel className="student-phone-pending" title={t('Pending requests')}><RequestRows requests={pending} onCancel={request => confirmSheet({ title: t('Cancel request?'), message: request.professionalName, confirmText: t('Cancel request'), onConfirm: async () => { await repo.cancelLinkRequest(request.id); refresh(); return true } })}/></ManagementPanel>}
      <ManagementPanel className="student-phone-directory" title={t('Profissionais vinculados ({0})', data.professionals.length)} action={<Link className="management-button" to="/student/professionals/add"><Icon name="personPlus"/>{t('Adicionar profissional')}</Link>}>
        {data.professionals.length>3&&<SearchField aria-label={t('Buscar por nome')} placeholder={t('Buscar por nome')} value={query} onChange={event=>setQuery(event.target.value)} onClear={()=>setQuery('')}/>}
        {professionals.length ? <div className="student-coach-people coach-grid">{professionals.map(person => <article className="student-coach-person coach-card" key={person.professionalId}><Link className="management-person-link" to={`/student/professionals/${person.professionalId}`}><ManagementAvatar name={person.professionalName} avatarRef={person.avatarRef} lookupMissingAvatar={false}/><div className="student-phone-person-copy"><h3>{person.professionalName}</h3>{person.specialties?.length>0&&<p>{person.specialties.join(' · ')}</p>}</div><Icon name="chevronRight"/></Link><div className="student-coach-person-plan"><span>{t('Received plans')}</span><strong data-empty={!Number.isSafeInteger(person.receivedCount)||undefined}>{Number.isSafeInteger(person.receivedCount)?person.receivedCount:t('Not recorded')}</strong></div><div className="student-coach-card-actions"><Link className="management-button" to={`/student/professionals/${person.professionalId}?section=training`}><Icon name="dumbbell"/>{t('Treino')}</Link><Link to={`/student/professionals/${person.professionalId}?section=summary`}>{t('Perfil profissional')}</Link><Link to={`/student/professionals/${person.professionalId}?section=history`}>{t('Histórico')}</Link></div></article>)}</div> : <ManagementEmpty title={t(query?'Nenhum resultado.':'Você ainda não possui profissionais vinculados.')} description={t(query?'Buscar por nome':'Use o convite recebido para começar o acompanhamento.')} action={query?<Button onClick={()=>setQuery('')}>{t('Clear filters')}</Button>:<Link className="management-button" to="/student/professionals/add">{t('Adicionar profissional')}</Link>} />}</ManagementPanel>
      {data.requests.some(request=>request.status!=='pending')&&<details className="fpp-details-flow"><summary>Histórico de solicitações</summary><RequestRows requests={data.requests.filter(request=>request.status!=='pending')}/></details>}

    </>}
  </ManagementLayout>
}

function RequestRows({requests,onCancel=undefined}) {return requests.map(request=><article key={request.id} className="fpp-request-row"><h3>{request.professionalName}</h3><ManagementStatus>{request.status==='pending'?'Aguardando resposta':request.status==='accepted'?'Aceito':request.status==='rejected'?'Recusado':'Cancelado'}</ManagementStatus><p>{request.status==='pending'?'Solicitação enviada':request.status==='accepted'?'Solicitação aceita':request.status==='rejected'?'Solicitação recusada':'Solicitação cancelada'}</p><time>{professionalDate(request.createdAt)}</time>{request.status==='pending'&&onCancel&&<Button onClick={()=>onCancel(request)}>{t('Cancel request')}</Button>}</article>)}
