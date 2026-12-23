import { appErrorMessage } from '../lib/app-errors.js'
import Icon from '../components/Icon.jsx'
import InviteQrCode from '../components/InviteQrCode.jsx'
import Link from '../components/ManagementLink.jsx'
import { t } from '../lib/i18n.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { inviteLink, normalizeInviteCode, professionalDate, statusLabel, professionalInviteState } from '../lib/professional-ux.js'
import { Button, TextField, ActionMenu } from '../components/ui.jsx'
import { useUI } from '../store/useUI.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import { ManagementAvatar, ManagementPanel, ManagementEmpty, ManagementStatus } from '../components/ManagementUI.jsx'
import { FppActionFeedback, FppSkeleton } from '../components/FppFeedback.jsx'
import './professional-invites.css'
import './professional-invite-flow.css'

const copyText = async value => {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value)
  const input = document.createElement('textarea'); input.value = value; input.style.position = 'fixed'; input.style.opacity = '0'; document.body.append(input); input.select()
  try { if (!document.execCommand('copy')) throw new Error('copy-failed') }
  finally { input.remove() }
}

export default function ProfessionalInvites() {
  const auth = useAuth()
  return <InvitesWorkspace key={auth.user?.id || 'anonymous'} userId={auth.user?.id} />
}

function InvitesWorkspace({ userId = undefined }) {
  const [params, setParams] = useSearchParams()
  const creating = params.get('section') === 'create'
  const selectedCode = params.get('code')
  const section = params.get('section')
  const mode = section === 'requests' ? 'requests' : section === 'history' || (!section && params.has('status')) || selectedCode ? 'history' : 'invite'
  const requesting = mode === 'requests'
  const filter = ['active','used','revoked'].includes(params.get('status')) ? params.get('status') : 'all'
  const setFilter = value => setParams(previous => { const next = new URLSearchParams(previous); next.set('section','history'); value === 'all' ? next.delete('status') : next.set('status',value); return next }, {replace:true})
  const currentContext = useRef(params.toString())
  currentContext.current = params.toString()
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const mounted = useRef(true)
  const savingRef = useRef(false)
  const [invites, setInvites] = useState([])
  const [busy, setBusy] = useState(Boolean(userId))
  const [saving, setSaving] = useState(false)
  const [savingPersonal, setSavingPersonal] = useState(false)
  const [editingPersonal, setEditingPersonal] = useState(false)
  const editingPersonalRef = useRef(editingPersonal)
  editingPersonalRef.current = editingPersonal
  const [personalDraft, setPersonalDraft] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [confirmId, setConfirmId] = useState('')
  const [deleteId, setDeleteId] = useState('')

  const refresh = useCallback(async () => {
    setBusy(true)
    setError('')
    try {
      const rows = await repo.invites()
      if (mounted.current) {
        setInvites(rows)
        const personal = rows.find(item => item.is_personal)
        if (!editingPersonalRef.current && personal) setPersonalDraft(personal.code)
      }
    } catch (failure) {
      if (mounted.current) setError(appErrorMessage(failure, t('Não foi possível carregar os convites.')))
    } finally {
      if (mounted.current) setBusy(false)
    }
  }, [repo])

  useEffect(() => {
    mounted.current = true
    if (userId && !requesting) refresh()
    return () => { mounted.current = false }
  }, [refresh, userId, requesting])

  const create = async () => {
    if (savingRef.current) return false
    savingRef.current = true
    const requestContext = currentContext.current
    setSaving(true); setError(''); setMessage('')
    try {
      const result = await repo.createInvite('code')
      if (!mounted.current) return false
      const invite = Array.isArray(result) ? result[0] : result
      const code = normalizeInviteCode(invite?.code)
      if (!code) throw new Error('missing-code')
      setMessage(t('Convite criado. Compartilhe o código abaixo.'))
      setInvites(items => items.some(item => normalizeInviteCode(item.code) === code) ? items : [{ ...invite, code, is_personal: false, status: 'pending' }, ...items])
      return { code, requestContext, invite }
    } catch (cause) {
      if (mounted.current) setError(appErrorMessage(cause, t('Não foi possível criar o convite.')))
      throw cause
    } finally {
      savingRef.current = false
      if (mounted.current) setSaving(false)
    }
  }

  const created = async ({ code, requestContext, invite }) => {
    if (!mounted.current) return
    await refresh()
    if (!mounted.current) return
    setInvites(items => items.some(item => normalizeInviteCode(item.code) === code) ? items : [{ ...invite, code, is_personal: false, status: 'pending' }, ...items])
    if (currentContext.current === requestContext) setParams({ section: 'result', code })
  }

  const savePersonal = async () => {
    if (savingPersonal) return false
    setSavingPersonal(true); setError(''); setMessage('')
    try {
      const saved = await repo.savePersonalInviteCode(personalDraft)
      if (!mounted.current) return false
      const normalized = normalizeInviteCode(saved?.code)
      if (!normalized) throw new Error('missing-personal-code')
      setInvites(items => items.map(item => item.is_personal ? { ...item, ...saved, code: normalized, is_personal: true, is_custom: true } : item))
      setPersonalDraft(normalized)
      setEditingPersonal(false)
      setMessage(t('Código pessoal atualizado.'))
      return true
    } catch (cause) {
      if (mounted.current) setError(cause.message === 'professional-invite-code-taken'
        ? t('Esse código já está em uso. Escolha outro.')
        : appErrorMessage(cause, 'Não foi possível salvar o código pessoal. Tente novamente.'))
      return false
    } finally {
      if (mounted.current) setSavingPersonal(false)
    }
  }

  const cancelPersonalEdit = () => {
    setPersonalDraft(personal?.code || '')
    setEditingPersonal(false)
    setError('')
  }

  const revoke = async id => {
    if (savingRef.current) return false
    savingRef.current = true; setSaving(true); setError('')
    try {
      await repo.revokeInvite(id)
      if (!mounted.current) return false
      return true
    } catch (cause) {
      if (mounted.current) setError(appErrorMessage(cause, t('Não foi possível revogar este convite.')))
      throw cause
    } finally {
      savingRef.current = false
      if (mounted.current) setSaving(false)
    }
  }

  const revoked = async () => {
    if (!mounted.current) return
    setConfirmId(''); setMessage(t('Convite revogado.'))
    await refresh()
  }

  const deleteRevoked = async id => {
    if (savingRef.current) return false
    savingRef.current = true; setSaving(true); setError(''); setMessage('')
    try {
      await repo.deleteInvite(id)
      return { id }
    } catch (cause) {
      if (mounted.current) setError(appErrorMessage(cause, t('Não foi possível excluir este convite.')))
      throw cause
    } finally {
      savingRef.current = false
      if (mounted.current) setSaving(false)
    }
  }

  const deleted = result => {
    if (!mounted.current || !result) return
    setInvites(items => items.filter(item => item.id !== result.id))
    setDeleteId(''); setMessage(t('Convite excluído do histórico.'))
    if (selectedCode) setParams({ section: 'history' })
  }

  const share = async (code, kind) => {
    setError(''); setMessage('')
    const link = inviteLink(window.location.origin, code)
    try {
      if (kind === 'share') await navigator.share({ title: t('Convite Fit Pro Player'), url: link })
      else {
        await copyText(kind === 'code' ? code : link)
        if (mounted.current) setMessage(t(kind === 'code' ? 'Código copiado.' : 'Link copiado.'))
      }
    } catch (err) {
      if (err?.name === 'AbortError') return false
      if (mounted.current) setError(appErrorMessage(err, t('Não foi possível compartilhar o convite. Tente novamente.')))
      throw err
    }
  }

  const showQr=code=>useUI.getState().openSheet(close=><section><h3>{t('Código do convite')}</h3><InviteQrCode value={inviteLink(window.location.origin,code)}/><Button onClick={close}>{t('Close')}</Button></section>,{title:t('Código do convite')})
  const personal = invites.find(item => item.is_personal)
  const generated = invites.filter(item => !item.is_personal)
  const pending = generated.filter(item => professionalInviteState(item) === 'active')
  const used = generated.filter(item => professionalInviteState(item) === 'used')
  const revokedInvites = generated.filter(item => professionalInviteState(item) === 'revoked')
  const selected = selectedCode ? generated.find(item => normalizeInviteCode(item.code) === normalizeInviteCode(selectedCode)) : null
  const selectedState = selected ? professionalInviteState(selected) : null
  const visible = selectedCode ? selected ? [selected] : [] : [...pending,...used,...revokedInvites].filter(item=>filter==='all'||professionalInviteState(item)===filter)

  return <ManagementLayout className={`professional-page fpp-management-invites${selectedCode?' is-selected-invite':''}`} title={creating ? t('Convidar aluno') : 'Convidar'} subtitle={creating?'Gere um convite para uma pessoa e compartilhe.':'Convide alunos, responda pedidos de vínculo e consulte o histórico.'} backTo={creating || selectedCode ? '/professional/invites' : '/professional'}>
    {!creating && !selectedCode && <nav className="invite-flow-menu" aria-label="Convidar, pedidos e histórico">
      <Link to="/professional/invites" aria-current={mode==='invite'?'page':undefined}><Icon name="personPlus"/><span>Convidar</span></Link>
      <Link to="/professional/invites?section=requests" aria-current={mode==='requests'?'page':undefined} aria-label="Pedidos de vínculo"><Icon name="envelope"/><span>Pedidos</span></Link>
      <Link to="/professional/invites?section=history" aria-current={mode==='history'?'page':undefined} aria-label="Histórico de convites"><Icon name="history"/><span>Histórico</span></Link>
    </nav>}
    {error && <p role="alert" className="management-error">{error} <Button intent="quick" onClick={refresh}>{t('Tentar novamente')}</Button></p>}
    {message && <FppActionFeedback state="success" className="management-notice">{message}</FppActionFeedback>}
    {!userId ? <ManagementEmpty title={t('Entre na sua conta para continuar.')} />
      : mode === 'requests' ? <LinkRequests key={params.get('requestStatus') || 'pending'} repo={repo} userId={userId} history={params.get('requestStatus')==='history'} />
      : creating ? <ManagementPanel className="professional-invite-create coach-card" title="Novo convite individual" description="Um código para um aluno.">
        <p>Gere o convite e envie o código ou link para o aluno. O vínculo começa quando ele confirmar.</p>
        <p className="professional-invite-create-help">Para convidar vários alunos, use seu código pessoal na página de convites.</p>
        <div className="row-actions fpp-spaced-actions">
          <Button variant="primary" intent="primary" onAction={create} onSuccess={created} disabled={saving || busy} loadingLabel={t('Criando…')} successLabel={t('Convite criado.')} errorLabel={t('Tentar novamente')}>{t('Gerar convite')}</Button>
          <Link className="management-button" to="/professional/invites">{t('Cancelar')}</Link>
        </div>
      </ManagementPanel>
        : busy ? <FppSkeleton label={t('Carregando convites…')} />
          : error&&!invites.length ? <ManagementEmpty title="Convites indisponíveis" description="Tente carregar novamente para consultar seus convites."/>
          : <>
            {mode === 'invite' && <ManagementPanel className="management-personal-invite-panel coach-card coach-card--accent" title={t('Código pessoal')} description="Reutilize este código para convidar vários alunos. Cada aluno confirma o próprio vínculo.">
              {personal ? <div className="management-personal-invite">
                <div className="management-personal-invite-copy">
                  <strong className="invite-code">{normalizeInviteCode(personal.code)}</strong>
                  <ManagementStatus tone="success">{t('Reutilizável')}</ManagementStatus>
                  <p className="muted small">{personal.is_custom ? t('Código personalizado') : t('Acompanha seu nome profissional')}</p>
                </div>
                <div className="professional-personal-code-qr"><InviteQrCode value={inviteLink(window.location.origin,personal.code)}/><span>Aponte a câmera para abrir o convite</span></div>

                {editingPersonal ? <div className="management-personal-invite-edit">
                  <label htmlFor="professional-personal-code">{t('Código pessoal')}</label>
                  <TextField id="professional-personal-code" aria-label={t('Código pessoal')} autoComplete="off" maxLength={120} value={personalDraft} onChange={event => setPersonalDraft(event.target.value)} />
                  <p className="muted small">{t('Espaços e pontuação serão removidos ao salvar.')}</p>
                  <div className="row-actions fpp-spaced-actions">
                    <Button variant="primary" intent="primary" disabled={savingPersonal || !normalizeInviteCode(personalDraft)} onClick={savePersonal}>{savingPersonal ? t('Salvando…') : t('Salvar código')}</Button>
                    <Button disabled={savingPersonal} onClick={cancelPersonalEdit}>{t('Cancelar')}</Button>
                  </div>
                </div> : <div className="management-personal-invite-actions">
                  <div className="row-actions fpp-spaced-actions">
                    <Button intent="quick" onAction={() => share(normalizeInviteCode(personal.code), 'code')} successLabel={t('Código copiado.')} errorLabel={t('Tentar novamente')}>{t('Copiar código')}</Button>
                    <Button variant="primary" icon="link" intent="quick" onAction={() => share(normalizeInviteCode(personal.code), 'link')} successLabel={t('Link copiado.')} errorLabel={t('Tentar novamente')}>{t('Copiar link')}</Button>
                    {navigator.share && <Button intent="quick" onAction={() => share(normalizeInviteCode(personal.code), 'share')} errorLabel={t('Tentar novamente')}>{t('Compartilhar')}</Button>}
                    <ActionMenu label={t('Mais opções')} items={[{id:'qr',label:t('QR Code'),onSelect:()=>showQr(personal.code)},{id:'edit',label:t('Editar código'),onSelect:()=>{setPersonalDraft(personal.code);setEditingPersonal(true);setError('')}}]}/>
                  </div>
                </div>}
              </div> : <ManagementEmpty title="Código pessoal indisponível" description="Atualize os convites para tentar carregar seu código." action={<Button onClick={refresh}>Atualizar convites</Button>}/>}
            </ManagementPanel>}

            {mode === 'invite' && <div className="coach-grid invite-flow-options">
              <ManagementPanel className="coach-card" title="Convidar uma pessoa" description="Gere um código exclusivo para um aluno e acompanhe o uso."><Link className="management-button management-button-primary" to="/professional/invites?section=create"><Icon name="personPlus"/>Novo convite individual</Link></ManagementPanel>
              <ManagementPanel className="coach-card" title="Acompanhar convites" description="Consulte os códigos enviados, quem utilizou e os convites revogados."><Link className="management-button" to="/professional/invites?section=history">Ver histórico de convites</Link></ManagementPanel>
            </div>}

            {mode === 'history' && <ManagementPanel className="professional-invite-history coach-card" action={!selectedCode && <Link className="management-button" to="/professional/invites?section=create">Novo convite</Link>} title={selectedCode ? selectedState==='used'?'Convite utilizado':selectedState==='revoked'?'Convite revogado':t('Compartilhar convite') : 'Convites individuais'} description={selectedCode ? selectedState==='used'?'Este convite já foi utilizado. Consulte abaixo quem confirmou o vínculo.':selectedState==='revoked'?'Este convite não pode mais ser utilizado.':'Envie o código ou link ao aluno. Ele precisa confirmar para criar o vínculo.' : 'Cada convite pode ser utilizado por um aluno. Consulte o status e as opções abaixo.'}>
              {!selectedCode && <div className="professional-invite-filters" role="group" aria-label={t('Resumo dos convites')}>
                {[['all','Todos',generated.length],['active','Pendentes',pending.length],['used','Utilizados',used.length],['revoked','Revogados',revokedInvites.length]].map(([value,label,count])=><Button key={value} appearance="custom" intent="quick" aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label} ({count})</Button>)}
              </div>}
              {!visible.length && <ManagementEmpty icon="personPlus" title={selectedCode ? t('Convite não encontrado.') : filter==='active'?'Nenhum convite pendente':filter==='used'?'Nenhum convite utilizado':filter==='revoked'?'Nenhum convite revogado':t('Nenhum convite pendente.')} description={selectedCode?'Volte à lista para consultar os convites disponíveis.':filter!=='all'?'Os convites com este status aparecerão aqui.':'Use seu código pessoal ou gere um convite para um aluno.'} action={selectedCode?<Link className="management-button" to="/professional/invites">Voltar para convites</Link>:filter!=='all'?<Button onClick={()=>setFilter('all')}>Ver todos os convites</Button>:<Link className="management-button" to="/professional/invites?section=create">{t('Convidar aluno')}</Link>} />}
              <div className="management-invite-list">{visible.map(item => {
                const code = normalizeInviteCode(item.code)
                const state = professionalInviteState(item)
                const isPending = state === 'active'
                const isUsed = state === 'used'
                return <article className="management-invite" key={item.id || code}>
                  <details className="management-invite-options" open={Boolean(selectedCode)} onToggle={event => { if (!event.currentTarget.open) { if (confirmId === item.id) setConfirmId(''); if (deleteId === item.id) setDeleteId('') } }}>
                    <summary>
                      <span className="professional-invite-row-main"><strong className="invite-code">{code}</strong><span className="management-invite-date">{item.created_at ? t('Criado em {0}', professionalDate(item.created_at)) : 'Data de criação não informada'}</span></span>
                      <ManagementStatus tone={isUsed ? 'used' : 'neutral'}>{isUsed && <Icon name="check" />}{isPending?'Pendente':statusLabel(state)}</ManagementStatus>
                    </summary>
                    <div className="management-invite-options-body">
                      {isUsed && <div className="management-invite-recipient"><strong>{t('Utilizado por')}: {item.used_by_name || t('Usuário indisponível')}</strong>{(item.used_at || item.accepted_at) && <p className="muted small">{t('Aceito em {0}', professionalDate(item.used_at || item.accepted_at))}</p>}</div>}
                      {isPending && <>

                        <div className="row-actions fpp-spaced-actions">
                          <Button intent="quick" onAction={() => share(code, 'code')} successLabel={t('Código copiado.')} errorLabel={t('Tentar novamente')}>{t('Copiar código')}</Button>
                          <Button variant="primary" icon="link" intent="quick" onAction={() => share(code, 'link')} successLabel={t('Link copiado.')} errorLabel={t('Tentar novamente')}>{t('Copiar link')}</Button>
                          {navigator.share && <Button intent="quick" onAction={() => share(code, 'share')} errorLabel={t('Tentar novamente')}>{t('Compartilhar')}</Button>}
                        </div>
                        {confirmId === item.id ? <div className="danger-confirm"><span>{t('Revogar este convite?')}</span><Button variant="danger" intent="critical" disabled={saving} onAction={() => revoke(item.id)} onSuccess={revoked} successLabel={t('Convite revogado.')} errorLabel={t('Tentar novamente')}>{t('Confirmar')}</Button><Button activation="immediate" disabled={saving} onClick={() => setConfirmId('')}>{t('Cancelar')}</Button></div>
                          : item.id && <ActionMenu label={t('Mais opções')} items={[{id:'qr',label:t('QR Code'),onSelect:()=>showQr(code)},{id:'revoke',label:t('Revogar'),danger:true,onSelect:()=>setConfirmId(item.id)}]}/>}
                      </>}
                      {state === 'revoked' && <>
                        <p className="muted small">{t('Convite revogado.')}</p>
                        {deleteId === item.id ? <div className="danger-confirm"><span>{t('Excluir este convite do histórico?')}</span><Button variant="danger" intent="critical" disabled={saving} onAction={() => deleteRevoked(item.id)} onSuccess={deleted} successLabel={t('Convite excluído.')} errorLabel={t('Tentar novamente')}>{t('Confirmar exclusão')}</Button><Button activation="immediate" disabled={saving} onClick={() => setDeleteId('')}>{t('Cancelar')}</Button></div>
                          : item.id && <Button variant="danger" disabled={saving} onClick={() => setDeleteId(item.id)}>{t('Excluir do histórico')}</Button>}
                      </>}
                    </div>
                  </details>
                </article>
              })}</div>
              {selectedCode&&visible.length>0&&<Link className="management-button" to="/professional/invites">{t('Voltar para convites')}</Link>}
            </ManagementPanel>}
          </>}
  </ManagementLayout>
}

function LinkRequests({ repo, userId, history }) {
  const [params] = useSearchParams()
  const rawPage = Number(params.get('requestPage') || 1)
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1
  const historyUrl = value => `/professional/invites?section=requests&requestStatus=history${value > 1 ? `&requestPage=${value}` : ''}`
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let alive = true
    setData(null)
    setError('')
    const load = history ? repo.linkRequestHistory(userId, { offset: (page - 1) * 20, limit: 20 }) : repo.linkRequests()
    load.then(result => { if (alive) { setData(result); setError('') } }).catch(cause => { if (alive) setError(appErrorMessage(cause, 'Não foi possível carregar as solicitações.')) })
    return () => { alive = false }
  }, [repo, userId, history, page, retry])
  const items = data?.items || []
  const pending = items.filter(item => item.status === 'pending')
  const resolved = items.filter(item => item.status !== 'pending')
  const visible = history ? resolved : pending
  const labels = { pending: 'Aguardando resposta', accepted: 'Aceito', rejected: 'Recusado', cancelled: 'Cancelado' }
  return <section className="coach-stack invite-request-workspace" aria-label="Pedidos de vínculo">
    <div className="invite-request-heading"><div><h2>{history ? 'Histórico de pedidos' : 'Pedidos recebidos'}</h2><p>{history ? 'Consulte os pedidos já respondidos ou cancelados.' : 'Abra o perfil antes de aceitar ou recusar o vínculo.'}</p></div><Link className="management-button" to={history ? '/professional/invites?section=requests' : '/professional/invites?section=requests&requestStatus=history'}>{history ? 'Ver pendentes' : 'Ver histórico'}</Link></div>
    {error ? <ManagementEmpty title="Solicitações indisponíveis" description={error} action={<Button onClick={()=>setRetry(value=>value+1)}>Tentar novamente</Button>}/> : !data ? <FppSkeleton label="Carregando solicitações…"/> : <>
      <p className="invite-request-count">{visible.length} {history ? 'nesta página do histórico' : 'aguardando resposta'}</p>
      {!visible.length && <ManagementEmpty icon="person2" title={history ? 'Nenhuma solicitação no histórico' : 'Nenhuma solicitação pendente'} description={history ? 'Os pedidos respondidos ou cancelados aparecerão aqui.' : 'Quando um aluno solicitar o vínculo, você poderá revisar o perfil aqui.'}/>}
      <div className="coach-stack">{visible.map(item => <Link className="coach-card invite-request-card" key={item.id} to={`/professional/requests/${encodeURIComponent(item.id)}${history ? `?from=history&requestPage=${page}` : ''}`} aria-label={`Ver solicitação de ${item.displayName}`}><ManagementAvatar name={item.displayName} avatarRef={item.avatarRef} userId={item.studentUserId}/><div className="invite-request-person"><strong>{item.displayName}</strong><span>Solicitado em {professionalDate(item.createdAt)}</span>{item.resolvedAt && <span>Respondido em {professionalDate(item.resolvedAt)}</span>}</div><ManagementStatus tone={item.status==='pending'?'warning':'neutral'}>{labels[item.status] || item.status}</ManagementStatus><span className="invite-request-open">Ver perfil<Icon name="chevronRight"/></span></Link>)}</div>
      {history && (page > 1 || data.hasMore) && <nav className="row-actions fpp-spaced-actions" aria-label="Páginas do histórico de solicitações">{page > 1 && <Link className="management-button" to={historyUrl(page - 1)}>Anterior</Link>}<span>Página {page}</span>{data.hasMore && <Link className="management-button" to={historyUrl(page + 1)}>Próxima</Link>}</nav>}
    </>}
  </section>
}
