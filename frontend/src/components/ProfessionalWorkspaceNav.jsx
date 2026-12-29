import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'
import useManagementNavVisibility from './useManagementNavVisibility.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { useStore } from '../store/useStore.js'
import DynamicDialMenu from './DynamicDialMenu.jsx'
import './professional-workspace-nav.css'

// One short vocabulary everywhere: Hoje, Alunos, Convidar, Modelos and Mais.
// The desktop sidebar lists the Mais destinations under that same heading; on
// mobile Mais opens them above the bottom bar. Routes are unchanged.
const PRIMARY = [
  { k: 'today', label: () => t('Today'), to: '/professional', icon: 'house', exact: true },
  { k: 'students', label: () => t('Students'), to: '/professional/students', icon: 'person2' },
  { k: 'invite', label: () => 'Convidar', to: '/professional/invites', icon: 'personPlus', badge: true, also: '/professional/requests' },
  { k: 'templates', label: () => t('Templates'), to: '/professional/templates', icon: 'clipboard', also: '/professional/programs' },
]
const MORE = [
  { k: 'insights', label: () => t('Follow-up'), to: '/professional/insights', icon: 'chart' },
  { k: 'cycles', label: () => t('Training cycles'), to: '/professional/periodization', icon: 'calendar' },
  { k: 'profile', label: () => t('Perfil profissional'), to: '/professional/profile', icon: 'personCircle', also: '/professional-profile' },
]

// Pending link requests are the only badge: they are decisions waiting on the
// professional. The count is shared across mounts for a minute and refreshed
// whenever a relationship changes, so the bar never invents a number.
let badgeCache = { value: null, at: 0, promise: null }
function loadPendingRequests() {
  const client = getBrowserSupabaseClient()
  if (!client) return Promise.resolve(null)
  if (badgeCache.promise) return badgeCache.promise
  if (badgeCache.value !== null && Date.now() - badgeCache.at < 60000) return Promise.resolve(badgeCache.value)
  badgeCache.promise = createProfessionalWorkflowRepository({ client }).linkRequests()
    .then(result => {
      const pending = (result.items || []).filter(item => !item.status || item.status === 'pending')
      const total = pending.length === (result.items || []).length && Number.isSafeInteger(result.total) ? result.total : pending.length
      badgeCache = { value: total, at: Date.now(), promise: null }
      return total
    })
    .catch(() => { badgeCache.promise = null; return badgeCache.value })
  return badgeCache.promise
}

export default function ProfessionalWorkspaceNav({ pendingRequests = undefined }) {
  const ref = useManagementNavVisibility()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const menuStyle = useStore(state => state.S.menuStyle)
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)
  const [dialOpen, setDialOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  useEffect(() => {
    const fit = () => setViewportWidth(window.innerWidth)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  useEffect(() => { setDialOpen(false) }, [pathname, menuStyle])
  const [fetched, setFetched] = useState(badgeCache.value)
  const pending = pendingRequests === undefined ? fetched : pendingRequests

  useEffect(() => { setMoreOpen(false) }, [pathname])
  useEffect(() => {
    if (pendingRequests !== undefined) return undefined
    let alive = true
    const load = () => loadPendingRequests().then(value => { if (alive && value !== null) setFetched(value) })
    const refresh = () => { badgeCache = { value: null, at: 0, promise: null }; load() }
    load()
    window.addEventListener('professional-relationship-changed', refresh)
    return () => { alive = false; window.removeEventListener('professional-relationship-changed', refresh) }
  }, [pendingRequests, pathname])

  const isActive = item => item.exact
    ? pathname === item.to
    : pathname === item.to || pathname.startsWith(item.to + '/') || (item.also && (pathname === item.also || pathname.startsWith(item.also + '/')))
  const moreActive = MORE.some(isActive)

  const link = item => <Link key={item.k} to={item.to} aria-current={isActive(item) ? 'page' : undefined}
    aria-label={item.badge && pending > 0 ? `Convidar, ${pending} ${pending === 1 ? 'pedido aguardando resposta' : 'pedidos aguardando resposta'}` : undefined}>
    <span className="professional-nav-icon"><Icon name={item.icon} />
      {item.badge && pending > 0 && <span className="professional-nav-badge" aria-hidden="true">{pending > 99 ? '99+' : pending}</span>}
    </span>
    <span>{item.label()}</span>
  </Link>

  // Menu em arco também na área profissional (mobile): mesmos destinos reais
  // da barra (Hoje, Alunos, Convidar, Modelos) e o Mais vira submenu do arco.
  if (viewportWidth < 768 && menuStyle !== 'bar') {
    const dialGo = item => ({
      k: 'prof-' + item.k, icon: item.icon, label: item.label(), sub: item.label(),
      badge: item.badge && pending > 0 ? pending : undefined,
      active: isActive(item), onSelect: () => navigate(item.to),
    })
    const dialItems = [
      ...PRIMARY.map(dialGo),
      { k: 'prof-more', icon: 'more', label: t('More'), sub: 'Acompanhamento, ciclos e perfil',
        active: moreActive,
        children: [
          ...MORE.map(dialGo),
          { k: 'prof-back-app', icon: 'house', label: t('Back to app'), sub: 'Voltar ao aplicativo',
            active: false, onSelect: () => navigate('/home') },
        ] },
    ]
    return <nav ref={ref} className="professional-workspace-nav management-nav is-dial" aria-label={t('Navegação da área profissional')}>
      <DynamicDialMenu items={dialItems} open={dialOpen} onOpenChange={setDialOpen} />
    </nav>
  }

  return <nav ref={ref} className="professional-workspace-nav management-nav" aria-label={t('Navegação da área profissional')}>
    {PRIMARY.map(link)}
    <div className="professional-nav-more">
      <button type="button" className="professional-nav-more-toggle" aria-expanded={moreOpen} aria-haspopup="true"
        data-active={moreActive || undefined} onClick={() => setMoreOpen(open => !open)}>
        <span className="professional-nav-icon"><Icon name="more" /></span><span>{t('More')}</span>
      </button>
      <div className="professional-nav-more-panel" data-open={moreOpen || undefined}>{MORE.map(link)}<Link to="/home"><span className="professional-nav-icon"><Icon name="house" /></span><span>{t('Back to app')}</span></Link></div>
    </div>
  </nav>
}
