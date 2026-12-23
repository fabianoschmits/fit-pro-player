export function assignmentLabel(assignment) {
  return [assignment.program_title, assignment.version_number != null && 'v' + assignment.version_number].filter(Boolean).join(' · ') || '—'
}

export function deriveProfessionalPlanState({ assignments = [], draft = null, dirty = false, relationshipId = null, programId = null } = {}) {
  const selectedAssignment = assignments.find(item => item.is_selected === true) || null
  const program = programId || draft?.program_id
  const relationship = relationshipId || draft?.relationship_id
  const latestSentAssignment = assignments.filter(item => (!program || item.program_id === program) && (!relationship || item.relationship_id === relationship))
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0] || null
  const hasUnsentChanges = dirty || Boolean(draft && draft.revision !== draft.sent_revision)
  const sameProgram = selectedAssignment && latestSentAssignment && selectedAssignment.program_id === latestSentAssignment.program_id && selectedAssignment.relationship_id === latestSentAssignment.relationship_id
  const applicationState = !selectedAssignment ? 'unconfirmed' : sameProgram && selectedAssignment.version_id !== latestSentAssignment.version_id ? 'update_pending' : 'selected'
  return { selectedAssignment, latestSentAssignment, draftRevision: draft?.revision ?? null, sentRevision: draft?.sent_revision ?? null,
    hasUnsentChanges, applicationState, primaryAction: hasUnsentChanges ? 'review' : draft ? 'edit' : 'create' }
}

// One canonical plan status for the student header, summary, training tab and
// editor bar, so the same plan is never described two different ways.
// Priority: unsent work first (it needs the professional), then a sent update
// waiting on the student, then the plan in use, then a sent-but-unconfirmed
// plan, then a saved draft, then no plan at all.
export function professionalPlanStatus(plan, { relationshipActive = true, draft = null } = {}) {
  if (!relationshipActive) return { key: 'ended', labelKey: 'Vínculo encerrado', assignment: plan?.selectedAssignment || plan?.latestSentAssignment || null }
  if (plan?.hasUnsentChanges) return { key: 'unsent', labelKey: 'Unsent changes', assignment: plan.latestSentAssignment || plan.selectedAssignment || null, draftTitle: draft?.title || null }
  if (plan?.applicationState === 'update_pending') return { key: 'update-pending', labelKey: 'Update sent; previous version remains in use', assignment: plan.latestSentAssignment, inUseAssignment: plan.selectedAssignment }
  if (plan?.selectedAssignment) return { key: 'in-use', labelKey: 'Plan in use', assignment: plan.selectedAssignment }
  if (plan?.latestSentAssignment) return { key: 'sent-unconfirmed', labelKey: 'Sent plan', detailKey: 'Use of this professional plan is not confirmed', assignment: plan.latestSentAssignment }
  if (draft) return { key: 'draft', labelKey: 'Draft saved', assignment: null, draftTitle: draft.title || null }
  return { key: 'none', labelKey: 'No confirmed plan', assignment: null }
}

// The single primary action that follows from the canonical status.
// target: 'editor' | 'review' | 'training' | 'history'
export function professionalPlanNextAction(plan, { relationshipActive = true, draft = null } = {}) {
  const status = professionalPlanStatus(plan, { relationshipActive, draft })
  switch (status.key) {
    case 'ended': return { key: 'view-history', labelKey: 'View student history', target: 'history', status }
    case 'unsent': return { key: 'review-send', labelKey: 'Review and send', target: 'review', status }
    case 'update-pending':
    case 'sent-unconfirmed': return { key: 'view-sent', labelKey: 'View plan', target: 'training', status }
    case 'in-use': return { key: 'edit', labelKey: 'Open plan editor', target: 'editor', status }
    case 'draft': return { key: 'continue-draft', labelKey: 'Continue draft', target: 'editor', status }
    default: return { key: 'build', labelKey: 'Build plan', target: 'editor', status }
  }
}
