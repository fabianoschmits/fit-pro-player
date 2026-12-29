import { PROFESSIONAL_PRIMARY_DESTINATIONS, PROFESSIONAL_UTILITY_DESTINATIONS, PROFESSIONAL_STUDENT_SECTIONS, professionalStudentSectionLocation, professionalBackLocation } from '../lib/professional-workspace-navigation.js'
import { useCommunityAccess } from '../community-access/CommunityAccess.jsx'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { effectiveRoutine } from '../lib/history.js'
import { todayISO } from '../lib/format.js'
import { getLang, t } from '../lib/i18n.js'

import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { createConsoleRepository } from '../lib/console.js'
import Icon from './Icon.jsx'
import DynamicDialMenu from './DynamicDialMenu.jsx'
import NavigationIcon from './NavigationIcon.jsx'
import { useFppActivation } from './useFppActivation.js'
import './tabbar-motion.css'
import { getVisualId, findIconMorph } from './icon-morph-registry.jsx'

import { resolveNavigationContext, uniqueNavigationDestinations } from '../lib/navigation-contexts.js'
import { startTabShortLabel } from '../lib/ux.js'

const NAVIGATION_LAYOUT_KEY = 'fpp_navigation_layout_v1'
const PIVOT_WIDTH = 28
const menuHeightForWidth = width => width < 768 ? 68 : 52
const MAX_ARM_WIDTH = 320

function NavItemIcon({ item, resume, active, visible, activation, entryKey = undefined }) {
  if (item.k === 'home' || item.k === 'plan' || item.k === 'start' || item.k === 'workout' || item.k === 'stats') {
    const iconName = item.k === 'workout' ? 'start' : item.k
    return <NavigationIcon name={iconName} resume={resume} active={active} visible={visible} activation={activation} entryKey={entryKey} />
  }
  return <Icon name={item.icon} />
}

function dockLabel(item, state) {
  const compact = {
    'prof-insights':'Alertas', 'prof-profile':'Perfil', 'prof-periodization':'Ciclos',
    'student-list':'Equipe', 'ps-notes':'Notas',
  }
  return getLang() === 'pt' && compact[item.k] ? compact[item.k] : item.label(state)
}

function DockSlotButton({ item, active, state = undefined, visible, entryKey = undefined, onSelect }) {
  const trigger = useFppActivation({ onActivate: onSelect })
  const [activation, setActivation] = useState(0)

  const currentVisualId = getVisualId(item, state)

  // Transition state: keeps previous snapshot (item + visualId) during item change
  const [transition, setTransition] = useState({
    current: item,
    currentVisualId,
    previous: null,
    previousVisualId: null,
    animating: false,
  })

  // Detect item or visual identity change
  useEffect(() => {
    setTransition(prev => {
      // If it's the exact same item and visual state, preserve without morph
      if (prev.current.k === item.k && prev.currentVisualId === currentVisualId) {
        return { ...prev, current: item, currentVisualId }
      }
      return {
        current: item,
        currentVisualId,
        previous: prev.current,
        previousVisualId: prev.currentVisualId,
        animating: true,
      }
    })
  }, [item, currentVisualId])

  const onAnimationEnd = () => {
    setTransition(prev => ({
      ...prev,
      previous: null,
      previousVisualId: null,
      animating: false,
    }))
  }

  const select = event => {
    if (!event.defaultPrevented && !trigger.pressed) setActivation(value => value + 1)
    trigger.run(event)
  }

  const isAction = Boolean(item.action)
  const fullLabel = item.label(state)
  const shortLabel = dockLabel(item, state)
  const accessibleLabel = fullLabel.includes(shortLabel) ? fullLabel : shortLabel + ' · ' + fullLabel

  // Query registry for specific icon morph between previous and current visual IDs
  const morph = transition.animating
    ? findIconMorph(transition.previousVisualId, transition.currentVisualId)
    : null

  return <button type="button" data-tab-key={item.k} aria-label={accessibleLabel}
    className={'corner-nav-tab' + (isAction ? ' corner-nav-tab--start' : '') + (active ? ' is-active' : '')}
    onClick={select} aria-current={active ? 'page' : undefined}>
    <span className="dock-slot-content">
      {transition.previous && (
        <span className="dock-slot-layer dock-slot-layer--exiting" aria-hidden="true" onAnimationEnd={onAnimationEnd}>
          <span className="corner-nav-icon" style={{ visibility: morph ? 'hidden' : 'visible' }}>
            <NavItemIcon item={transition.previous} resume={Boolean(state.active)} active={false} visible={visible} activation={0} />
          </span>
          <span>{dockLabel(transition.previous,state)}</span>
        </span>
      )}
      <span className={'dock-slot-layer dock-slot-layer--current' + (transition.animating ? ' is-entering' : '')}>
        <span className="corner-nav-icon">
          {morph ? (
            <morph.Component isReversed={morph.isReversed} />
          ) : (
            <NavItemIcon item={item} resume={Boolean(state.active)} active={active} visible={visible} activation={activation} entryKey={entryKey} />
          )}
        </span>
        <span>{shortLabel}</span>
      </span>
    </span>
  </button>
}

// Keep a moved menu reachable, including after rotating or resizing the screen.
function constrainPosition(point, height = menuHeightForWidth(window.innerWidth)) {
  const margin = window.innerWidth >= 768 ? 16 : 0
  const bottom = Math.max(0, window.innerHeight - height - margin)
  return {
    x: Math.max(margin, Math.min(point.x, window.innerWidth - PIVOT_WIDTH - margin)),
    y: Math.max(Math.min(160, bottom), Math.min(point.y, bottom)),
  }
}

function readNavigationLayout() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(NAVIGATION_LAYOUT_KEY) || 'null')
    const point = saved?.position
    return {
      open: true,
      position: Number.isFinite(point?.x) && Number.isFinite(point?.y) ? constrainPosition(point) : null,
    }
  } catch { return { open: true, position: null } }
}

export default function TabBar({ onStart }) {
  const nav = useNavigate(), loc = useLocation()
  const {blocked:communityBlocked,checking:communityChecking}=useCommunityAccess()
  const S = useStore(s => s.S), isGuest = useStore(s => s.isGuest()), auth = useAuth()
  const account = auth.status === 'authenticated' ? auth.user : null
  const [layout, setLayout] = useState(readNavigationLayout)
  const { open, position } = layout
  const setPosition = value => setLayout(current => {
    const next = typeof value === 'function' ? value(current.position) : value
    return next === current.position ? current : { ...current, position: next }
  })
  const [moreOpen, setMoreOpen] = useState(false)
  const [dialOpen, setDialOpen] = useState(false)
  const [dialPending, setDialPending] = useState(0)
  const [professional, setProfessional] = useState(false), [consoleAccess, setConsoleAccess] = useState(false)
  const [moveReady, setMoveReady] = useState(false)
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)
  const [viewportHeight, setViewportHeight] = useState(() => window.innerHeight)
  const menuHeight = menuHeightForWidth(viewportWidth)
  const rootRef = useRef(null), moreTrigger = useRef(null), firstMore = useRef(null), dialTrigger = useRef(null)
  const drag = useRef(null), ignoreClickUntil = useRef(0)
  const free = position !== null

  // Only the bottom bar's layout survives an app restart; More stays transient.
  useEffect(() => {
    try { window.localStorage.setItem(NAVIGATION_LAYOUT_KEY, JSON.stringify({ open, position })) } catch { /* optional browser operation may be unavailable */ }
  }, [open, position])

  useEffect(() => {
    let alive = true
    setProfessional(false)
    setConsoleAccess(false)
    if (account?.id) {
      const client = getBrowserSupabaseClient()
      createProfessionalWorkflowRepository({ client }).professionalRole(account.id).then(v => alive && setProfessional(v)).catch(() => {})
      createConsoleRepository({ client }).adminRole(account.id).then(v => alive && setConsoleAccess(v)).catch(() => {})
    }
    return () => { alive = false }
  }, [account?.id])

  useEffect(() => {
    if (!moreOpen) return
    firstMore.current?.focus()
    const close = event => {
      if (event.key === 'Escape') {
        setMoreOpen(false)
        ;(dialTrigger.current || moreTrigger.current)?.focus()
      } else if (event.type === 'pointerdown' && !rootRef.current?.contains(event.target)) setMoreOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [moreOpen])

  useEffect(() => { setDialOpen(false) }, [loc.pathname, S.menuStyle])

  // Badge real de pendências (pedidos aguardando + plano atualizado não usado),
  // mesma regra da página Conta; busca no mobile logado (cache de 60s).
  const dialPendingAt = useRef(0)
  useEffect(() => {
    let alive = true
    if (!(account?.id && viewportWidth < 768)) return undefined
    if (Date.now() - dialPendingAt.current < 60000) return undefined
    dialPendingAt.current = Date.now()
    const repo = createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() })
    const requests = typeof repo.studentLinkRequests === 'function'
      ? repo.studentLinkRequests().then(rows => rows.filter(row => row.status === 'pending').length).catch(() => 0)
      : Promise.resolve(0)
    const updates = typeof repo.planLibrary === 'function'
      ? repo.planLibrary().then(library => (Array.isArray(library?.items) ? library.items : [])
          .filter(item => item.source_type === 'professional' && item.available && item.plan_update &&
            !(item.id === S.activeLibraryId && item.version?.id === S.assignedProgram?.versionId)).length).catch(() => 0)
      : Promise.resolve(0)
    Promise.all([requests, updates]).then(([a, b]) => { if (alive) setDialPending(a + b) })
    return () => { alive = false }
  }, [account?.id, loc.pathname, viewportWidth, S.activeLibraryId, S.assignedProgram?.versionId])

  useEffect(() => {
    const fit = () => {
      setViewportWidth(window.innerWidth)
      setViewportHeight(window.innerHeight)
      setPosition(point => point && constrainPosition(point))
    }
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  if (!((auth.status === 'authenticated' || isGuest) && S.onboardingDone)) return null

  const start = () => {
    if (S.active) return nav('/workout')
    if (!S.routines.length) return nav('/plan')
    const routine = effectiveRoutine(S, todayISO())
    if (routine?.ex.length) return onStart(routine.id)
    nav('/workout')
  }
  const go = to => {
    setMoreOpen(false)
    const inStudent = /^\/professional\/students\//.test(loc.pathname)
    const state = inStudent && /^\/professional\/students\//.test(to) ? loc.state
      : inStudent && /^\/professional\/students(\?|$)/.test(to) ? { studentsScroll: loc.state?.studentsScroll } : undefined
    nav(to, { state })
  }
  const menuKeys = event => {
    const buttons = [...rootRef.current.querySelectorAll('[role="menuitem"]:not(:disabled)')]
    const current = buttons.indexOf(document.activeElement)
    let next
    if (event.key === 'ArrowDown') next = (current + 1) % buttons.length
    if (event.key === 'ArrowUp') next = (current - 1 + buttons.length) % buttons.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = buttons.length - 1
    if (event.key === 'Tab') { setMoreOpen(false); moreTrigger.current?.focus() }
    if (next !== undefined) { event.preventDefault(); buttons[next]?.focus() }
  }

  const canDrag = free || moveReady
  const SNAP_THRESHOLD = 64

  const beginDrag = event => {
    if (!canDrag || event.button > 0 || event.isPrimary === false) return
    const rect = rootRef.current.getBoundingClientRect()
    drag.current = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, moved: false }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  const moveDrag = event => {
    const origin = drag.current
    if (!origin) return
    const dx = event.clientX - origin.x, dy = event.clientY - origin.y
    if (!origin.moved && Math.hypot(dx, dy) < 6) return
    origin.moved = true
    event.preventDefault()

    const rawY = origin.top + dy
    const margin = window.innerWidth >= 768 ? 16 : 0
    const bottomLimit = Math.max(0, window.innerHeight - menuHeightForWidth(window.innerWidth) - margin)

    // Magnet snap to bottom footer
    if (rawY >= bottomLimit - SNAP_THRESHOLD) {
      setPosition(null)
      setMoveReady(false)
    } else {
      setPosition(constrainPosition({ x: origin.left + dx, y: rawY }))
    }
  }
  const endDrag = () => {
    if (drag.current?.moved) { ignoreClickUntil.current = Date.now() + 300; setMoveReady(false) }
    drag.current = null
  }
  const moveMenu = () => {
    if (free) {
      setPosition(null)
      setMoveReady(false)
    } else {
      setMoveReady(true)
    }
    setMoreOpen(false)
    moreTrigger.current?.focus()
  }
  /** @type {Array<[string,Array<{icon:string,title:string,sub?:string,to?:string,action?:Function,dragToggle?:boolean}>]>} */
  const groups = [
    ['Geral', [
      { icon: 'person', title: 'Dados pessoais', sub: 'Seus dados e informações', to: '/personal-data' },
      { icon: 'gear', title: t('Settings'), sub: t('Language, units, backup & preferences'), to: '/settings' },
      ...(consoleAccess ? [{ icon: 'gear', title: 'Central da plataforma', sub: 'Operação da plataforma', to: '/console' }] : []),
    ]],
    ['Treino', [
      { icon: 'list', title: t('Exercises'), sub: 'Catálogo completo', to: '/library' },
      { icon: 'history', title: t('History'), sub: t('All your past workouts'), to: '/history' },
      { icon: 'chartLine', title: 'Evolução corporal', sub: 'Medidas semanais e evolução do corpo', to: '/body-progress' },
    ]],
    ...((account || professional) ? [/** @type {[string,Array<{icon:string,title:string,sub?:string,to?:string,action?:Function,dragToggle?:boolean}>]} */ (['Acompanhamento', [
      ...(professional ? [...PROFESSIONAL_PRIMARY_DESTINATIONS, ...PROFESSIONAL_UTILITY_DESTINATIONS].map(item => ({icon:item.icon,title:t(item.title),to:item.to})) : []),
      ...(account ? [{ icon: 'personCircle', title: 'Meus profissionais', sub: 'Programas e prescrições', to: '/student/professionals' }] : []),
      ...(professional ? [{ icon: 'clipboard', title: 'Área profissional', sub: 'Hoje, alunos, convites e modelos', to: '/professional' }] : []),
    ]])] : []),
    ...((account && !professional) ? [/** @type {[string,Array<{icon:string,title:string,sub?:string,to?:string,action?:Function,dragToggle?:boolean}>]} */ (['Conta', [{ icon: 'clipboard', title: 'Tornar-se profissional', sub: t('Create your profile to coach students'), to: '/professional/profile' }]])] : []),
    ['Sobre', [
      { icon: 'info', title: 'Ajuda e suporte', sub: 'Dúvidas, críticas e sugestões', to: '/support' },
      { icon: 'info', title: 'Sobre o Fit Pro Player', sub: 'Informações do aplicativo', to: '/privacy' },
      { icon: 'shield', title: 'Termos e privacidade', sub: 'Privacidade, cookies e direitos LGPD', to: '/privacy-settings' },
      { icon: 'expand', title: free ? 'Prender menu ao rodapé' : 'Mover menu livremente', sub: free ? 'Volta para a posição padrão' : 'Arraste o pivô para posicionar', action: moveMenu, dragToggle: true },
    ]],
  ]
  const resolved = resolveNavigationContext({
    pathname: (communityBlocked || communityChecking) && loc.pathname.startsWith('/community') ? '/home' : loc.pathname,
    search: loc.search,
    navigationState: loc.state,
    workoutState: S.active,
    hasActiveWorkout: Boolean(S.active),
  })
  const studentMatch = loc.pathname.match(/^\/professional\/students\/([^/]+)/)
  if (studentMatch) groups.unshift([t('Students'), [
    { icon: 'person2', title: t('Switch student'), to: professionalBackLocation({studentsBackTo:loc.state?.studentsBackTo}) },
    ...[...PROFESSIONAL_STUDENT_SECTIONS, ['notes','Private notes','clipboard'], ['relationship','Vínculo','person2']].map(([section,label,icon]) => ({icon,title:t(label),to:professionalStudentSectionLocation(studentMatch[1],section,loc.search)})),
  ]])
  if (loc.pathname.startsWith('/student/professionals/')) {
    const id = loc.pathname.split('/')[3]
    if (!['add','materials'].includes(id)) groups.unshift([t('Meus profissionais'), [{icon:'person2',title:t('Vínculo'),to:'/student/professionals/'+id+'?section=relationship'}]])
  }
  const navItems = resolved.items
  if (!navItems.length) return null
  const currentKey = resolved.activeKey
  const preferredExtra = resolved.contextId === 'home'
    ? (communityBlocked||communityChecking?{icon:'person',label:'Conta',to:'/account'}:{ icon: 'heart', label: 'Comunidade', to: '/community' })
    : resolved.contextId === 'training'
      ? { icon: 'dumbbell', label: t('Start workout'), shortLabel: t('Start'), to: '/workout' }
      : resolved.contextId === 'workout'
        ? { icon: 'list', label: t('Exercises'), to: '/library' }
        : { icon: 'calendar', label: t('Plan'), to: '/plan' }
  const managementExtras = resolved.contextId === 'professionalStudent'
    ? [{icon:'person2', label:t('Students'), to:professionalBackLocation({studentsBackTo:loc.state?.studentsBackTo})}]
    : resolved.contextId === 'professional' ? [
      {icon:'chart', label:t('Follow-up'), to:'/professional/insights'},
      {icon:'calendar', label:t('Training cycles'), to:'/professional/periodization'},
      {icon:'personCircle', label:t('Perfil profissional'), to:'/professional/profile'},
    ] : []
  const candidates = [...managementExtras,preferredExtra,
    { icon: 'history', label: t('History'), to: '/history' },
    { icon: 'person', label: t('Account'), to: '/account' }]
  const extraNav = uniqueNavigationDestinations([...navItems, ...candidates])[navItems.length]

  // Menu em arco (padrão oficial): todas as telas do cliente/aluno no mobile
  // onde a navegação principal aparece, tanto com conta autenticada quanto em
  // modo convidado/local. Quem prefere a barra inferior troca em
  // Configurações > Aparência (S.menuStyle === 'bar'). Desktop mantém a barra
  // flutuante; a área profissional tem o próprio arco (ProfessionalWorkspaceNav)
  // com destinos profissionais, então aqui ela fica de fora para não duplicar.
  // Telas sem navegação principal (auth/onboarding, conversa da comunidade,
  // console/convite) já retornam antes ou com navItems vazio.
  const professionalContext = resolved.contextId === 'professional' || resolved.contextId === 'professionalStudent'
  const dialMode = viewportWidth < 768 && S.menuStyle !== 'bar' && !professionalContext
  const path = loc.pathname
  const dialGo = (k, icon, label, sub, to, badge) => ({
    k, icon, label, sub, badge: badge || undefined, active: path === to,
    onSelect: () => go(to),
  })
  const dialItems = dialMode ? [
    { k: 'home', icon: 'house', label: t('Home'), sub: 'Sua página inicial',
      active: path === '/home', onSelect: () => go('/home') },
    { k: 'plan', icon: 'calendar', label: t('Plan'), sub: 'Plano, exercícios e profissionais', badge: dialPending || undefined,
      active: path.startsWith('/plan') || path === '/library' || path.startsWith('/student/professionals'),
      children: [
        dialGo('plan-main', 'clipboard', 'Meu plano', 'Rotinas da semana', '/plan'),
        dialGo('plan-library', 'list', t('Exercises'), 'Catálogo completo', '/library'),
        dialGo('plan-cycles', 'calendar', 'Ciclos', t('Training cycles'), '/plan/periodization'),
        { ...dialGo('plan-professionals', 'personCircle', 'Profissionais', 'Meus profissionais', '/student/professionals', dialPending),
          active: path.startsWith('/student/professionals') && !['/student/professionals/materials', '/student/professionals/add'].includes(path) },
        dialGo('plan-materials', 'folder', 'Materiais', 'Planos e materiais recebidos', '/student/professionals/materials'),
        dialGo('plan-add', 'personPlus', 'Adicionar', 'Adicionar profissional', '/student/professionals/add'),
      ] },
    { k: 'start', icon: 'dumbbell', label: startTabShortLabel(S),
      sub: S.active ? 'Continuar o treino' : 'Começar o treino de hoje',
      active: Boolean(S.active) || path === '/workout', onSelect: start },
    { k: 'progress', icon: 'chart', label: 'Evolução', sub: 'Progresso, histórico e corpo',
      active: path.startsWith('/progress') || ['/history', '/stats', '/body-progress'].includes(path),
      children: [
        dialGo('progress-main', 'chart', 'Resumo', 'Visão geral da evolução', '/progress'),
        dialGo('progress-weekly', 'calendar', 'Semanal', 'Resumo da semana', '/progress/weekly'),
        dialGo('progress-compare', 'shuffle', 'Comparação', 'Comparar treinos', '/progress/training-map'),
        dialGo('progress-exercises', 'chartLine', 'Exercícios', t('Exercise progress'), '/progress/exercises'),
        dialGo('progress-muscles', 'arm', 'Músculos', t('Muscle groups worked'), '/progress/muscles'),
        dialGo('progress-activity', 'flame', 'Atividade', t('Monthly activity'), '/progress/activity'),
        dialGo('progress-weight', 'scale', 'Peso', t('Body weight'), '/progress/weight'),
        dialGo('progress-history', 'history', t('History'), 'Todos os treinos anteriores', '/progress/history'),
        dialGo('progress-body', 'ruler', 'Corpo', t('Body measurements'), '/progress/body'),
        dialGo('progress-photos', 'camera', 'Fotos', t('Progress photos'), '/progress/photos'),
      ] },
    ...(!communityBlocked && !communityChecking ? [
      { k: 'community', icon: 'heart', label: 'Comunidade', sub: 'Feed, mensagens e perfil',
        active: path.startsWith('/community'),
        children: [
          dialGo('community-feed', 'heart', 'Feed', 'Publicações da comunidade', '/community'),
          dialGo('community-messages', 'message', 'Mensagens', 'Suas conversas', '/community/messages'),
          dialGo('community-profile', 'personCircle', 'Meu perfil', 'Suas publicações', '/community/profile'),
        ] },
    ] : []),
    { k: 'account', icon: 'person', label: t('Account'), sub: 'Dados, ajustes e suporte',
      active: ['/account', '/more', '/settings', '/personal-data'].includes(path) || path.startsWith('/support') || path.startsWith('/privacy') || ['/terms', '/data-rights'].includes(path),
      children: [
        dialGo('account-main', 'personCircle', t('Account'), 'Visão geral da conta', '/account'),
        dialGo('account-data', 'person', 'Dados pessoais', 'Seus dados e informações', '/personal-data'),
        dialGo('account-settings', 'gear', t('Settings'), t('Language, units, backup & preferences'), '/settings'),
        { ...dialGo('account-support', 'info', 'Suporte', 'Ajuda e suporte', '/support'), active: path.startsWith('/support') },
      ] },
    { k: 'more', icon: 'more', label: t('More'), sub: 'Todas as opções',
      active: moreOpen, onSelect: () => { setDialOpen(false); setMoreOpen(true) } },
  ] : []
  // Expand toward the side with room, preserving the pivot's chosen location.
  const opensLeft = free && position.x > (viewportWidth - PIVOT_WIDTH) / 2
  const opensDown = free && position.y < (viewportHeight - menuHeight) / 2
  const armSpace = free ? (opensLeft ? position.x : viewportWidth - position.x - PIVOT_WIDTH) : 0
  const panelWidth = Math.min(320, viewportWidth - 24)
  const style = dialMode ? undefined : position ? {
    left: position.x, top: position.y, bottom: 'auto',
    '--menu-width': `${PIVOT_WIDTH + Math.min(MAX_ARM_WIDTH, armSpace)}px`,
    '--more-space': `${Math.max(0, opensDown ? viewportHeight - position.y - menuHeight - 44 : position.y - 44)}px`,
    '--more-left': `${Math.max(8, Math.min(position.x, viewportWidth - panelWidth - 8)) - position.x}px`,
  } : undefined

  return <div id="tabbar" data-context={resolved.contextId} ref={rootRef} className={'corner-nav' + (dialMode ? ' is-dial' : '') + (open ? ' is-open' : '') + (free ? ' is-free' : '') + (opensLeft ? ' opens-left' : '') + (opensDown ? ' opens-down' : '') + (moveReady ? ' is-move-ready' : '')} style={style}>

    <nav className="corner-nav-rail" aria-label={t('Main navigation')}>
      <button type="button" ref={moreTrigger} className="corner-nav-more-trigger"
        aria-label={moreOpen ? t('Close more options') : t('Open more options')} aria-haspopup="menu" aria-expanded={moreOpen} aria-controls="corner-nav-more"
        tabIndex={open ? undefined : -1} aria-hidden={!open} inert={!open}
        onPointerDown={beginDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
        onKeyDown={event => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setMoreOpen(true) } }}
        onClick={event => { if (event.detail === 0 || Date.now() >= ignoreClickUntil.current) setMoreOpen(value => !value) }}><Icon name={opensDown ? 'chevronDown' : 'chevronUp'} /></button>
      <div className="corner-nav-shell">
        <div id="corner-nav-main" className="corner-nav-main">
          {navItems.map((item, index) => <DockSlotButton key={`slot-${index}`} item={item} state={S} active={currentKey === item.k} visible={true} entryKey={loc.key} onSelect={() => item.action ? start() : go(item.to)} />)}
          <button type="button" className={`corner-nav-more-tab${loc.pathname === extraNav.to || (extraNav.to === '/community' && loc.pathname.startsWith('/community/')) ? ' is-active' : ''}`} aria-label={extraNav.label} aria-current={loc.pathname === extraNav.to || (extraNav.to === '/community' && loc.pathname.startsWith('/community/')) ? 'page' : undefined} onClick={() => go(extraNav.to)}>
            <span className="corner-nav-icon"><Icon name={extraNav.icon} /></span><span>{extraNav.shortLabel || extraNav.label}</span>
          </button>
        </div>
      </div>
      <div id="corner-nav-more" className={'corner-nav-more' + (moreOpen ? ' is-visible' : '')} role="menu" aria-label={t('Mais opções')} aria-hidden={!moreOpen} inert={!moreOpen} onKeyDown={menuKeys}>
        {groups.map(([group, links], groupIndex) => <section key={group}>
          <h2>{group}</h2>
          {links.map((item, index) => <button tabIndex={moreOpen ? undefined : -1}
            ref={groupIndex === 0 && index === 0 ? firstMore : undefined} key={item.title} role="menuitem" type="button"
            className={'corner-nav-more-item' + (item.dragToggle ? ' corner-nav-drag-toggle' : '')}
            onClick={() => item.action ? item.action() : go(item.to)}>
            <Icon name={item.icon} /><span><strong>{item.title}</strong><small>{item.sub}</small></span>
          </button>)}
        </section>)}
      </div>
      {dialMode && <DynamicDialMenu items={dialItems} open={dialOpen && !moreOpen}
        onOpenChange={value => { setDialOpen(value); if (value) setMoreOpen(false) }}
        centerRef={dialTrigger} />}
    </nav>
  </div>
}
