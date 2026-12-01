import { normalizePeriodizationSnapshot } from './training-periodization-core.js'
import { normalizeTrainingComparison } from './training-comparison.js'

// The persisted boundary for a finished session. Keep this pure so compatibility tests can
// exercise the exact shape the UI writes without mounting React or mutating store state.
export function normalizeWorkoutNote(value) {
  if (typeof value !== 'string') return null
  const note = value.trim()
  return note && note.length <= 500 ? note : null
}

export function buildCompletedWorkout(active, { end = Date.now(), prs = [], snapshotFor = undefined, endedEarly = false, note = undefined } = {}) {
  const start = active?.start || end
  const normalizedNote = normalizeWorkoutNote(note)
  const comparison = normalizeTrainingComparison(active?.comparison)
  const entries = (active?.entries || []).map(entry => {
    const completed = {
      id: entry.id,
      sets: entry.sets,
      topW: entry.topW || null,
      target: entry.target || null,
    }
    if (entry.sg) completed.sg = entry.sg
    if (entry.replacedFrom) completed.replacedFrom = entry.replacedFrom
    if (entry.replacedBy) completed.replacedBy = entry.replacedBy
    const snapshot = entry.muscleSnapshot || (typeof snapshotFor === 'function' ? snapshotFor(entry) : null)
    if (snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot)) {
      completed.muscleSnapshot = structuredClone(snapshot)
    }
    return completed
  }).filter(entry => entry.sets.some(set => set.done))

  return {
    id: active.id,
    ...(normalizePeriodizationSnapshot(active.periodization) ? { periodization: normalizePeriodizationSnapshot(active.periodization) } : {}),
    d: active.d,
    start,
    end,
    routineId: active.routineId,
    name: active.name,
    bw: active.bw,
    entries,
    prs,
    ...(comparison ? { comparison } : {}),
    ...(active.flex ? { flex: structuredClone(active.flex) } : {}),
    ...(Number.isFinite(active?.durationMs) ? { durationMs: Math.max(0, Math.round(active.durationMs)) } : {}),
    ...(endedEarly ? { endedEarly: true } : {}),
    ...(normalizedNote ? { note: normalizedNote } : {}),
    ...(active.professionalExecutionId ? {
      professionalExecutionId: active.professionalExecutionId,
      assignmentId: active.assignmentId,
      programVersionId: active.programVersionId,
      prescribedEntries: active.prescribedEntries,
      massUnit: 'kg',
    } : {}),
  }
}
