import {t} from '../../lib/i18n.js'
import { appErrorMessage } from '../../lib/app-errors.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { VERIFICATION_LABELS, verificationTone } from '../../lib/console.js'
import ConsoleShell from './ConsoleLayout.jsx'
import { useConsoleAccess, AccessGate } from './ConsoleAccess.jsx'
import { Avatar, Chip, SectionBody, Loading, Empty, Alert, SPRING, fmtDate } from './ConsoleUI.jsx'

export function ConsoleUsers() {
  const { userId, repo, allowed } = useConsoleAccess()
  const [params,setParams] = useSearchParams()
  const [rows, setRows] = useState([])
  const query=params.get('q')||''
  const setQuery=value=>setParams(previous=>{const next=new URLSearchParams(previous);value?next.set('q',value):next.delete('q');return next},{replace:true})
  const kind=params.get('kind')||''
  const setKind=value=>setParams(previous=>{const next=new URLSearchParams(previous);value?next.set('kind',value):next.delete('kind');return next},{replace:true})
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [limit, setLimit] = useState(50)
  const owner = useRef(userId)
  owner.current = userId

  const refresh = useCallback(async () => {
    const id = userId; setBusy(true)
    try {
      const next = await repo.listUsers({ query, accountKind: kind || null, limit })
      if (owner.current === id) { setRows(next); setError('') }
    } catch (failure) { if (owner.current === id) setError(appErrorMessage(failure, 'Não foi possível carregar os usuários.')) }
    finally { if (owner.current === id) setBusy(false) }
  }, [userId, repo, query, kind, limit])

  useEffect(() => {
    owner.current = userId
    if (userId && allowed) refresh()
    return () => { owner.current = null }
  }, [userId, allowed, query, kind, limit, refresh])

  const filters = [['', 'Todos'], ['account', 'Com conta'], ['local', 'Só local']]

  return (
    <AccessGate allowed={allowed}>
      <ConsoleShell userId={userId} allowed={allowed}>
        <div className="cx-page-body fpp-console-page fpp-console-page--users">
          <div className="cx-page-head">
            <h1 className="cx-page-title">Usuários</h1>
            <p className="cx-page-sub">Contas cadastradas, perfis e permissões de acesso.</p>
          </div>

          {/* search bar */}
          <div className="cx-search-wrap">
            <div className="cx-search-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="22" y2="22"/></svg>
            </div>
            <input
              className="cx-search"
              type="search"
              placeholder="E-mail, nome ou ID…"
              value={query}
              onChange={e => { setQuery(e.target.value); setLimit(50) }}
              aria-label="Buscar usuário"
            />
          </div>

          {/* filter pills */}
          <div className="cx-filter-pills" role="group" aria-label="Filtro">
            {filters.map(([v, l]) => (
              <motion.button
                key={v || 'all'}
                type="button"
                aria-pressed={kind === v}
                className={`cx-filter-pill${kind === v ? ' cx-filter-pill--on' : ''}`}
                onClick={() => { setKind(v); setLimit(50) }}
                whileTap={{ scale: 0.95 }}
                transition={SPRING}
              >
                {l}
              </motion.button>
            ))}
          </div>

          {error && <Alert onRetry={refresh}>{error}</Alert>}

          {busy ? <Loading label="Carregando usuários…" />
            : !rows.length
              ? <Empty title={t("Nenhum resultado")} sub="Ajuste a busca ou o filtro." />
              : (
                <>
                  <div className="cx-count-label">{rows.length} usuário{rows.length !== 1 ? 's' : ''}</div>
                  <div className="cx-desktop-table"><table><caption className="sr-only">Usuários e permissões</caption><thead><tr><th scope="col">Usuário</th><th scope="col">Papéis</th><th scope="col">{t("Estado")}</th><th scope="col">Cadastro</th></tr></thead><tbody>{rows.map(user=><tr key={user.userId}><td><Link state={{usersBackTo:`/console/users?${params}`}} to={`/console/users/${user.userId}`}><strong>{user.displayName||user.email||'Sem nome'}</strong><small>{user.email||'Sem e-mail'}</small></Link></td><td>{(user.roles||[]).join(' · ')}</td><td>{user.suspendedAt?'Suspenso':user.accountKind==='local'?'Local':'Conta'}</td><td>{fmtDate(user.createdAt)}</td></tr>)}</tbody></table></div>
                  <SectionBody className="cx-mobile-user-list">
                    {rows.map((user, i) => (
                      <motion.div key={user.userId} whileTap={{ scale: 0.985 }} transition={SPRING}>
                        <Link
                          className={`cx-user-row${i === rows.length - 1 ? ' cx-user-row--last' : ''}`}
                          state={{usersBackTo:`/console/users?${params}`}} to={`/console/users/${user.userId}`}
                        >
                          <Avatar name={user.displayName || user.email || 'Local'} />
                          <div className="cx-user-info">
                            <div className="cx-user-name">{user.displayName || user.email || 'Sem nome'}</div>
                            <div className="cx-user-meta">{user.email || 'Sem e-mail'}</div>
                            <div className="cx-user-badges">
                              <Chip tone={user.accountKind === 'local' ? 'warn' : 'ok'}>
                                {user.accountKind === 'local' ? 'Local' : 'Conta'}
                              </Chip>
                              {(user.roles || []).map(r => <Chip key={r}>{({ student: 'Aluno', professional: 'Profissional', admin: 'Administrador' })[r] || r}</Chip>)}
                              {user.suspendedAt && <Chip tone="err">Suspenso</Chip>}
                              {user.verificationStatus && (
                                <Chip tone={verificationTone(user.verificationStatus)}>
                                  {VERIFICATION_LABELS[user.verificationStatus] || user.verificationStatus}
                                </Chip>
                              )}
                            </div>
                          </div>
                          <div className="cx-user-right">
                            <div className="cx-user-date">{fmtDate(user.createdAt)}</div>
                            <div className="cx-chevron-lg" aria-hidden="true">›</div>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                  </SectionBody>
                  {rows.length >= limit && (
                    <button type="button" className="cx-load-more" onClick={() => setLimit(v => v + 50)}>
                      {t("Carregar mais")}
                    </button>
                  )}
                </>
              )
          }
        </div>
      </ConsoleShell>
    </AccessGate>
  )
}
