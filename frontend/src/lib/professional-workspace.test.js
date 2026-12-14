import { describe, expect, it } from 'vitest'
import { createProfessionalEditorContext, assignProfessionalDay } from './professional-editor-context.js'
import { deriveProfessionalPlanState } from './professional-plan-state.js'
import { normalizeProfessionalExecution, buildProfessionalStudentSummary } from './professional-student-view-model.js'

describe('professional workspace boundaries', () => {
  it('never inherits the professional personal routines, loads or cycles', () => {
    const personal = { displayUnit: 'lb', trainingCycles: [{ id: 'personal' }], exWeights: { '0025': { w: 200 } }, routines: [{ id: 'private' }], profile: { goal: 'lose_weight' } }
    const workspace = { routines: [{ id: 'student', name: 'A', ex: [] }], week: { 1: 'student' } }
    const context = createProfessionalEditorContext({ workspace, displayPreferences: personal, studentProfile: { goal: 'build_muscle' } })
    expect(context.trainingCycles).toEqual([])
    expect(context.exWeights).toEqual({})
    expect(context.routines).toEqual(workspace.routines)
    expect(context.profile.goal).toBe('build_muscle')
    const changed = assignProfessionalDay(context, 3, 'student')
    expect(changed.week).toEqual({ 1: 'student', 3: 'student' })
    expect(assignProfessionalDay(changed, 1, null).week).toEqual({ 3: 'student' })
    expect(workspace.week).toEqual({ 1: 'student' })
    expect(() => assignProfessionalDay(context, 2, 'private')).toThrow()
  })
  it('keeps the selected old version separate from delivery and unsent edits', () => {
    const selected = { id: 'old', version_id: 'v1', program_id: 'p', relationship_id: 'r', is_selected: true, status: 'revoked', created_at: '2026-12-01' }
    const sent = { id: 'new', version_id: 'v2', program_id: 'p', relationship_id: 'r', status: 'active', created_at: '2026-12-10' }
    const result = deriveProfessionalPlanState({ assignments: [selected, sent], draft: { program_id: 'p', relationship_id: 'r', revision: 8, sent_revision: 7 } })
    expect(result.selectedAssignment.id).toBe('old')
    expect(result.latestSentAssignment.id).toBe('new')
    expect(result.applicationState).toBe('update_pending')
    expect(result.hasUnsentChanges).toBe(true)
    expect(deriveProfessionalPlanState({ assignments: [sent] }).applicationState).toBe('unconfirmed')
  })
  it('uses authorized execution snapshots without inventing a planning denominator', () => {
    const raw = { id: 'execution', started_at: '2026-12-14T10:00:00Z', completed_at: '2026-12-14T10:30:00Z', status: 'completed', payload: { workoutId: 'workout', entries: [{ id: '0025', sets: [{ done: true, w: 20, r: 8 }] }] } }
    expect(normalizeProfessionalExecution(raw)).toMatchObject({ executionId: 'execution', workoutId: 'workout', durationMs: 1800000 })
    const summary = buildProfessionalStudentSummary({ detail: { executions: [raw] }, now: new Date('2026-12-14T15:00:00Z') })
    expect(summary.metrics.workouts).toBe(1)
    expect(summary.plannedWorkouts).toBeNull()
    expect(summary.adhesionPercent).toBeNull()
    expect(summary.canComparePeriods).toBe(false)
  })
})
