import { policyFor } from './progression.js'
import { modeOf } from './history.js'

/** Only presentation preferences may cross the personal/professional boundary.
 * @param {{workspace?:any,displayPreferences?:any,studentProfile?:any}} options
 */
export function createProfessionalEditorContext({ workspace = {}, displayPreferences = {}, studentProfile = {} } = {}) {
  return {
    routines: [], week: {}, ...structuredClone(workspace), displayUnit: displayPreferences.displayUnit || 'kg',
    profile: { ...studentProfile }, body: studentProfile.sex === 'female' ? 'female' : 'male',
    trainingCycles: [], assignedProgram: null, active: null, workouts: [], exWeights: {},
    dayPlanScopes: {}, dayPlan: {}, customEx: [], simpleMode: false, onboardingDone: true,
    restSec: 90, planMode: 'weekly',
  }
}

export function assignProfessionalDay(state, day, routineId) {
  if (!Number.isInteger(day) || day < 0 || day > 6 || (routineId && !state.routines.some(r => r.id === routineId))) throw new Error('invalid-day-assignment')
  const week = { ...state.week }
  if (routineId) week[day] = routineId
  else delete week[day]
  return { ...state, week }
}

/** Materialize inherited progression in a copy; delivery must not depend on personal settings. */
export function professionalDeliveryWorkspace(workspace) {
  return { ...structuredClone(workspace), routines: workspace.routines.map(routine => ({
    ...structuredClone(routine), ex: routine.ex.map(entry => ({
      ...structuredClone(entry), ...(routine.prog && !entry.prog ? { prog: policyFor(entry, routine, modeOf(entry)) } : {}),
    })),
  })) }
}
