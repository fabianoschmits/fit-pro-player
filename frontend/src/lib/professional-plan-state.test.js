import { describe, expect, it } from 'vitest'
import { deriveProfessionalPlanState, professionalPlanNextAction, professionalPlanStatus } from './professional-plan-state.js'

const assignment = (over = {}) => ({ id: 'a1', status: 'active', relationship_id: 'rel', program_id: 'prog', program_title: 'Plano A', version_id: 'v1', version_number: 1, created_at: '2026-12-01', ...over })
const statusOf = ({ assignments = [], draft = null, dirty = false, relationshipActive = true }) =>
  professionalPlanStatus(deriveProfessionalPlanState({ assignments, draft, dirty, relationshipId: 'rel' }), { relationshipActive, draft })
const actionOf = (input) =>
  professionalPlanNextAction(deriveProfessionalPlanState({ assignments: input.assignments || [], draft: input.draft || null, dirty: input.dirty || false, relationshipId: 'rel' }), { relationshipActive: input.relationshipActive !== false, draft: input.draft || null })

describe('professionalPlanStatus', () => {
  it('reports no plan and a build action when nothing exists', () => {
    expect(statusOf({}).key).toBe('none')
    expect(actionOf({})).toMatchObject({ key: 'build', target: 'editor' })
  })
  it('prioritizes unsent changes over the plan in use', () => {
    const draft = { title: 'Plano B', relationship_id: 'rel', revision: 3, sent_revision: 2 }
    const input = { assignments: [assignment({ is_selected: true })], draft }
    expect(statusOf(input).key).toBe('unsent')
    expect(actionOf(input)).toMatchObject({ key: 'review-send', target: 'review' })
  })
  it('treats local dirty edits as unsent', () => {
    const draft = { title: 'Plano A', relationship_id: 'rel', revision: 2, sent_revision: 2 }
    expect(statusOf({ assignments: [assignment({ is_selected: true })], draft, dirty: true }).key).toBe('unsent')
  })
  it('distinguishes a sent update waiting on the student from the version in use', () => {
    const current = assignment({ is_selected: true })
    const sent = assignment({ id: 'a2', version_id: 'v2', version_number: 2, created_at: '2026-12-10' })
    const status = statusOf({ assignments: [sent, current] })
    expect(status.key).toBe('update-pending')
    expect(status.assignment.id).toBe('a2')
    expect(status.inUseAssignment.id).toBe('a1')
    expect(actionOf({ assignments: [sent, current] })).toMatchObject({ key: 'view-sent', target: 'training' })
  })
  it('reports the plan in use with an edit action', () => {
    const input = { assignments: [assignment({ is_selected: true })] }
    expect(statusOf(input).key).toBe('in-use')
    expect(actionOf(input)).toMatchObject({ key: 'edit', target: 'editor' })
  })
  it('does not claim a sent plan is in use', () => {
    const input = { assignments: [assignment()] }
    expect(statusOf(input).key).toBe('sent-unconfirmed')
    expect(actionOf(input)).toMatchObject({ key: 'view-sent', target: 'training' })
  })
  it('reports a saved draft that was never sent as unsent work, not as a sent plan', () => {
    const draft = { title: 'Novo', relationship_id: 'rel', revision: 1, sent_revision: 0 }
    expect(statusOf({ draft }).key).toBe('unsent')
  })
  it('reports an ended relationship regardless of plan state', () => {
    const input = { assignments: [assignment({ is_selected: true })], relationshipActive: false }
    expect(statusOf(input).key).toBe('ended')
    expect(actionOf(input)).toMatchObject({ key: 'view-history', target: 'history' })
  })
})
