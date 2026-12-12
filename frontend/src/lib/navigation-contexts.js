import { t } from './i18n.js'
import { startTabShortLabel } from './ux.js'

export const NAVIGATION_CONTEXT_STORAGE_KEY = 'fpp_last_nav_context'

export function uniqueNavigationDestinations(items) {
  const seen = new Set()
  return items.filter(item => {
    const destination = item.to || (item.action ? '/workout' : item.k)
    if (seen.has(destination)) return false
    seen.add(destination)
    return true
  })
}

/**
 * Persists the latest active main context (training or progress) in sessionStorage.
 */
export function persistNavigationContext(contextId) {
  if (typeof window === 'undefined' || !window.sessionStorage) return
  if (contextId === 'training' || contextId === 'progress') {
    try {
      window.sessionStorage.setItem(NAVIGATION_CONTEXT_STORAGE_KEY, contextId)
    } catch { /* optional browser operation may be unavailable */ }
  }
}

/**
 * Retrieves the stored fallback context from sessionStorage.
 */
export function getStoredNavigationContext() {
  if (typeof window === 'undefined' || !window.sessionStorage) return null
  try {
    return window.sessionStorage.getItem(NAVIGATION_CONTEXT_STORAGE_KEY)
  } catch {
    return null
  }
}

// A running workout must remain one tap away without taking over the item that
// represents the screen the person is currently using. Less-frequent routes
// remain available from More.
function withResumeAction(items, activeKey, hasActiveWorkout) {
  if (!hasActiveWorkout || items.some(item => item.k === 'start')) return items
  const replaceAt = items.map((item, index) => ({ item, index })).reverse()
    .find(({ item }) => item.k !== 'home' && item.k !== activeKey)?.index
  if (replaceAt == null) return items
  const next = [...items]
  next[replaceAt] = { k: 'start', icon: 'dumbbell', action: true, to: '/workout', label: state => startTabShortLabel(state) }
  return next
}

/**
 * Resolves which navigation context, items, and active item key apply.
 */
/** @param {{pathname?:string,search?:string,navigationState?:unknown,workoutState?:unknown,hasActiveWorkout?:boolean}} options */
export function resolveNavigationContext({
  pathname = '',
  search = '',
  hasActiveWorkout = false,
}) {
  const normPath = pathname.replace(/\/+$/, '') || '/'

  if (normPath === '/' || normPath === '/onboarding' || normPath === '/connect' ||
      /^\/(invite|console)(\/|$)/.test(normPath) || /^\/community\/messages(\/|$)/.test(normPath)) {
    return { contextId: normPath.startsWith('/console') ? 'console' : 'none', items: [], activeKey: null, pivotItem: null }
  }

  // 1. Detect direct context from pathname
  let detectedContext = null
  let activeKey = null

  if (normPath === '/home' || normPath === '/tests/home-glass') {
    detectedContext = 'home'
    activeKey = 'home'
  } else if (normPath === '/community' || normPath.startsWith('/community/')) {
    detectedContext = 'home'
    activeKey = 'community'
  } else if (normPath === '/workout') {
    detectedContext = 'workout'
    activeKey = 'start'
  } else if (normPath === '/plan' || normPath === '/plan/periodization' || /^\/plan\/r\/[^/]+$/.test(normPath) || normPath === '/library') {
    detectedContext = 'training'
    if (normPath.startsWith('/plan')) activeKey = 'plan'
    else if (normPath === '/library') activeKey = 'library'
  } else if (['/progress/exercises','/progress/muscles','/progress/activity','/progress/weight'].includes(normPath) || normPath === '/progress' || normPath === '/progress/history' || normPath === '/progress/body' || normPath === '/progress/photos' || normPath === '/progress/training-map' || normPath === '/progress/weekly' || normPath === '/stats' || normPath === '/history' || normPath === '/body-progress' || normPath === '/stats/body-progress') {
    detectedContext = 'progress'
    activeKey = 'progress'
  } else if (normPath === '/account' || normPath === '/more') {
    detectedContext = 'account'
    activeKey = 'account'
  } else if (
    normPath === '/motion-feedback' || normPath === '/settings' ||
    normPath === '/personal-data' ||
    normPath === '/privacy-settings' ||
    normPath === '/privacy' ||
    normPath === '/terms' ||
    normPath === '/data-rights'
  ) {
    detectedContext = 'account'
    if (normPath === '/personal-data') activeKey = 'personal-data'
    else if (normPath === '/privacy-settings' || normPath === '/privacy' || normPath === '/terms' || normPath === '/data-rights') {
      activeKey = 'privacy-settings'
    } else {
      activeKey = 'settings'
    }
  } else if (normPath.startsWith('/support')) {
    detectedContext = 'support'
    if (normPath === '/support/tickets/new') activeKey = 'support-new'
    else if (normPath.startsWith('/support/tickets')) activeKey = 'support-tickets'
    else activeKey = 'support'
  } else if (normPath.startsWith('/student/professionals')) {
    const studentDetailMatch = normPath.match(/^\/student\/professionals\/([^/]+)$/)
    const subRoute = normPath.replace('/student/professionals', '')
    if (studentDetailMatch && subRoute !== '/add' && subRoute !== '/materials') {
      detectedContext = 'studentProfessionalDetail'
      const searchParams = new URLSearchParams(search || '')
      const section = searchParams.get('section')
      activeKey = section === 'training' ? 'prof-training' : 'prof-summary'
    } else {
      detectedContext = 'studentProfessionals'
      if (normPath === '/student/professionals/materials') activeKey = 'student-materials'
      else if (normPath === '/student/professionals/add') activeKey = 'student-add'
      else activeKey = 'student-list'
    }
  } else if (normPath.startsWith('/professional')) {
    // Detail page: /professional/students/:studentId
    const studentDetailMatch = normPath.match(/^\/professional\/students\/([^/]+)(?:\/plan(?:\/r\/[^/]+)?|\/periodization)?$/)
    if (studentDetailMatch) {
      detectedContext = 'professionalStudent'
      const searchParams = new URLSearchParams(search || '')
      const section = searchParams.get('section')
      activeKey = section === 'training' || normPath !== `/professional/students/${studentDetailMatch[1]}` ? 'ps-training' : 'ps-summary'
    } else {
      detectedContext = 'professional'
      if (normPath === '/professional/insights') activeKey = 'prof-insights'
      else if (normPath === '/professional/periodization') activeKey = 'prof-periodization'
      else if (normPath.startsWith('/professional/requests/')) activeKey = 'prof-students'
      else if (normPath === '/professional/students') activeKey = 'prof-students'
      else if ((normPath.startsWith('/professional/programs') || normPath.startsWith('/professional/templates'))) activeKey = 'prof-programs'
      else if (normPath.startsWith('/professional/invites')) activeKey = 'prof-invites'
      else if (normPath === '/professional/profile' || normPath.startsWith('/professional/profile/') || normPath === '/professional-profile') {
        activeKey = 'prof-profile'
      } else {
        activeKey = 'prof-overview'
      }
    }
  } else {
    // Default fallback
    detectedContext = 'home'
    activeKey = 'home'
  }

  // Update session storage if in persistent context
  if (detectedContext === 'training' || detectedContext === 'progress') {
    persistNavigationContext(detectedContext)
  }

  // Build items according to detected context
  let items = []

  switch (detectedContext) {
    case 'home':
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'plan', icon: 'calendar', to: '/plan', label: () => t('Plan') },
        { k: 'start', icon: 'dumbbell', action: true, label: s => startTabShortLabel(s) },
        { k: 'progress', icon: 'chart', to: '/progress', label: () => 'Evolução' },
      ]
      break

    case 'training':
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'plan', icon: 'calendar', to: '/plan', label: () => t('Plan') },
        { k: 'library', icon: 'list', to: '/library', label: () => t('Exercises') },
        { k: 'history', icon: 'history', to: '/history', label: () => t('History') },
      ]
      break

    case 'workout':
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'plan', icon: 'calendar', to: '/plan', label: () => t('Plan') },
        { k: 'start', icon: 'dumbbell', action: true, to: '/workout', label: s => startTabShortLabel(s) },
        { k: 'history', icon: 'history', to: '/history', label: () => t('History') },
      ]
      break

    case 'progress':
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'plan', icon: 'calendar', to: '/plan', label: () => t('Plan') },
        { k: 'start', icon: 'dumbbell', action: true, to: '/workout', label: s => startTabShortLabel(s) },
        { k: 'progress', icon: 'chart', to: '/progress', label: () => 'Evolução' },
      ]
      break

    case 'account':
      if (activeKey === 'account') {
        items = [
          { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
          { k: 'plan', icon: 'calendar', to: '/plan', label: () => t('Plan') },
          { k: 'start', icon: 'dumbbell', action: true, to: '/workout', label: s => startTabShortLabel(s) },
          { k: 'progress', icon: 'chart', to: '/progress', label: () => 'Evolução' },
        ]
        break
      }
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'settings', icon: 'gear', to: '/settings', label: () => t('Settings') },
        { k: 'personal-data', icon: 'person', to: '/personal-data', label: () => 'Dados pessoais' },
        { k: 'privacy-settings', icon: 'shield', to: '/privacy-settings', label: () => 'Privacidade' },
      ]
      break

    case 'support':
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'support', icon: 'info', to: '/support', label: () => 'Suporte' },
        { k: 'support-tickets', icon: 'history', to: '/support/tickets', label: () => 'Chamados' },
        { k: 'support-new', icon: 'chat', to: '/support/tickets/new', label: () => 'Novo chamado' },
      ]
      break

    case 'studentProfessionals':
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'student-list', icon: 'personCircle', to: '/student/professionals', label: () => 'Profissionais' },
        { k: 'student-materials', icon: 'clipboard', to: '/student/professionals/materials', label: () => 'Materiais' },
        { k: 'student-add', icon: 'plus', to: '/student/professionals/add', label: () => 'Adicionar' },
      ]
      break

    case 'studentProfessionalDetail': {
      const match = normPath.match(/^\/student\/professionals\/([^/]+)$/)
      const professionalId = match ? match[1] : ''
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'student-list', icon: 'personCircle', to: '/student/professionals', label: () => 'Profissionais' },
        {
          k: 'prof-summary',
          icon: 'info',
          to: `/student/professionals/${professionalId}?section=summary`,
          label: () => 'Resumo',
        },
        {
          k: 'prof-training',
          icon: 'dumbbell',
          to: `/student/professionals/${professionalId}?section=training`,
          label: () => 'Treino',
        },
      ]
      break
    }

    case 'professional':
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'prof-students', icon: 'personCircle', to: '/professional/students', label: () => 'Alunos' },
        { k: 'prof-insights', icon: 'chart', to: '/professional/insights', label: () => t('Follow-up') },
        { k: 'prof-programs', icon: 'clipboard', to: '/professional/templates', label: () => t('Templates') },
      ]
      break

    case 'professionalStudent': {
      const psMatch = normPath.match(/^\/professional\/students\/([^/]+)(?:\/plan(?:\/r\/[^/]+)?|\/periodization)?$/)
      const studentId = psMatch ? psMatch[1] : ''
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'prof-students', icon: 'personCircle', to: '/professional/students', label: () => 'Alunos' },
        {
          k: 'ps-summary',
          icon: 'info',
          to: `/professional/students/${studentId}?section=summary`,
          label: () => 'Resumo',
        },
        {
          k: 'ps-training',
          icon: 'clipboard',
          to: `/professional/students/${studentId}?section=training`,
          label: () => 'Treino',
        },
      ]
      break
    }

    default:
      items = [
        { k: 'home', icon: 'house', to: '/home', label: () => t('Home') },
        { k: 'plan', icon: 'calendar', to: '/plan', label: () => t('Plan') },
        { k: 'start', icon: 'dumbbell', action: true, label: s => startTabShortLabel(s) },
        { k: 'stats', icon: 'chart', to: '/stats', label: () => t('Stats') },
      ]
  }

  const professionalPages = {
    'prof-overview': { k:'prof-overview',icon:'clipboard',to:'/professional',label:()=>t('Área profissional') },
    'prof-periodization': { k:'prof-periodization',icon:'calendar',to:'/professional/periodization',label:()=>t('Periodization') },
    'prof-profile': { k:'prof-profile',icon:'personCircle',to:'/professional/profile',label:()=>t('Perfil profissional') },
    'prof-invites': { k:'prof-invites',icon:'bell',to:'/professional/invites',label:()=>t('Convites') },
  }
  if (detectedContext === 'professional' && !items.some(item => item.k === activeKey) && professionalPages[activeKey]) {
    items[items.length - 1] = professionalPages[activeKey]
  }
  items = uniqueNavigationDestinations(withResumeAction(items, activeKey, hasActiveWorkout))

  // Determine pivotItem: represents the current page when the menu is closed
  let pivotItem = items.find(item => item.k === activeKey) || null
  if (!pivotItem) {
    if (activeKey === 'account') {
      pivotItem = { k: 'account', icon: 'personCircle', to: '/account', label: () => t('Account') }
    } else if (activeKey === 'community') {
      pivotItem = { k: 'community', icon: 'heart', to: '/community', label: () => 'Comunidade' }
    } else if (activeKey === 'prof-overview') {
      pivotItem = { k: 'prof-overview', icon: 'clipboard', to: '/professional', label: () => 'Área profissional' }
    } else if (activeKey === 'prof-profile') {
      pivotItem = { k: 'prof-profile', icon: 'personCircle', to: '/professional/profile', label: () => 'Perfil profissional' }
    }
  }

  return {
    contextId: detectedContext,
    items,
    activeKey,
    pivotItem,
  }
}
