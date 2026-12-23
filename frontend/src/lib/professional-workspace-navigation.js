export const PROFESSIONAL_PRIMARY_DESTINATIONS = [
  { k: 'prof-overview', title: 'Today', to: '/professional', icon: 'house' },
  { k: 'prof-students', title: 'Students', to: '/professional/students', icon: 'person2' },
  { k: 'prof-invites', title: 'Convidar', to: '/professional/invites', icon: 'personPlus' },
  { k: 'prof-programs', title: 'Templates', to: '/professional/templates', icon: 'clipboard' },
]
export const PROFESSIONAL_UTILITY_DESTINATIONS = [
  { k: 'prof-insights', title: 'Follow-up', to: '/professional/insights', icon: 'chart' },
  { k: 'prof-periodization', title: 'Training cycles', to: '/professional/periodization', icon: 'calendar' },
  { k: 'prof-profile', title: 'Perfil profissional', to: '/professional/profile', icon: 'personCircle' },
]
export const PROFESSIONAL_STUDENT_SECTIONS = [
  ['summary', 'Summary', 'info'], ['training', 'Training', 'dumbbell'],
  ['evolution', 'Progress', 'chart'], ['history', 'History', 'history'],
]
export function professionalStudentSectionLocation(studentId, section, search = '') {
  const params = new URLSearchParams(search)
  params.set('section', section)
  return '/professional/students/' + encodeURIComponent(studentId) + '?' + params
}
export function professionalReturnState(location) {
  return { ...location.state, workspaceReturnTo: location.state?.workspaceReturnTo || location.pathname + location.search, workspaceReturnScroll: location.state?.workspaceReturnScroll ?? (typeof window === 'undefined' ? 0 : window.scrollY) }
}
export function professionalBackLocation(state, fallback = '/professional/students') {
  const candidate = state?.workspaceReturnTo || state?.studentsBackTo
  return typeof candidate === 'string' && /^\/professional(?:\/|\?|$)/.test(candidate) ? candidate : fallback
}
