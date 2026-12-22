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
