import { getInsightsAccount, trackInsight } from './insights-client.js'
import { serviceError } from './app-errors.js'
import { normalizeWeeklyPlan, validateAvailableWeeklyPlan } from './professional-program.js'

/** @typedef {{title:string,description:string,objective:string,weeklyPlan:Object,workoutTitles:Object<string,string>}} WeekDraft */
/** @typedef {{id:string,professionalUserId:string,title:string,description:?string,objective:?string,archived:boolean,createdAt:?string,updatedAt:?string}} ProgramMetadata */
/** @typedef {{id:string,programId:string,versionNumber:number,weeklyPlan:Object,workoutTitles:Object<string,string>,publishedAt:?string,createdAt:?string}} ProgramVersion */
/** @typedef {{body:string,updatedAt:?string}} StudentNote */
/** @template T @typedef {{items:T[],total:number,offset:number,hasMore:boolean}} Page */
/** @typedef {{id:string,title:string,assignmentId:string,versionId:string,versionNumber:number,assignedAt:string}} CurrentProgram */
/** @typedef {{studentUserId:string,displayName:string,avatarRef:?string,relationshipCreatedAt:string,currentProgram:?CurrentProgram,lastActivityAt:?string,attentionReasons:string[]}} StudentSummary */
/** @typedef {{id:string,title:string,description:?string,objective:?string,archived:boolean,workoutCount:number,studentCount:number,lastChangedAt:string}} ProgramSummary */
/** @typedef {{activeStudents:number,attentionStudents:number,todayWorkouts:number,activePrograms:number,pendingInvites:number,today:Object[],recentActivity:Object[]}} DashboardSummary */
const toCurrentProgram = value => value ? ({ id: value.id, title: value.title, assignmentId: value.assignment_id, versionId: value.version_id, versionNumber: value.version_number, assignedAt: value.assigned_at }) : null
const toStudentSummary = value => ({ ...toClientSummary(value), currentProgram: toCurrentProgram(value.current_program), lastActivityAt: value.last_activity_at || null, attentionReasons: value.attention_reasons || [], relationshipStatus: value.relationship_status || 'active', revokedAt: value.revoked_at || null })
const toLinkRequest = value => ({ id: value.id, studentUserId: value.student_user_id, professionalUserId: value.professional_user_id, displayName: value.display_name || 'Aluno', avatarRef: value.avatar_ref || null, professionalName: value.professional_name || 'Profissional', status: value.status, createdAt: value.created_at, resolvedAt: value.resolved_at || null, relationshipId: value.relationship_id || null })
const countOrUnknown = value => value !== null && value !== undefined && value !== '' && Number.isSafeInteger(Number(value)) && Number(value) >= 0 ? Number(value) : null
const toProgramSummary = value => ({ id: value.id, title: value.title, description: value.description || null, objective: value.objective || null, weeklyPlan: value.weekly_plan || {}, archived: Boolean(value.archived), workoutCount: countOrUnknown(value.workout_count), studentCount: countOrUnknown(value.student_count), lastChangedAt: value.last_changed_at || null })
export const programMuscleRoutine = program => ({ id: program?.id || 'program-preview', ex: Object.values(normalizeWeeklyPlan(program?.weeklyPlan || {})).flat().map(entry => ({ id: entry.exerciseId, sets: entry.sets })) })
const toExecution = value => ({ id: value.id, assignmentId: value.assignment_id || null, versionId: value.version_id || null, studentUserId: value.student_user_id, displayName: value.display_name || 'Aluno', avatarRef: value.avatar_ref || null, dayKey: value.day_key, status: value.status, startedAt: value.started_at, completedAt: value.completed_at || null, programTitle: value.program_title || null, versionNumber: value.version_number || null, prescriptionSnapshot: value.prescription_snapshot || {}, payload: value.payload || {} })
const toPage = (value, map) => {
  if (!value || !Array.isArray(value.items) || !Number.isSafeInteger(value.total) || value.total < 0 || !Number.isSafeInteger(value.offset) || value.offset < 0 || typeof value.has_more !== 'boolean') throw new Error('invalid-page')
  return { items: value.items.map(map), total: value.total, offset: value.offset, hasMore: value.has_more }
}
const toProgram = value => value ? ({
  id: value.id, professionalUserId: value.professional_user_id,
  title: value.title, description: value.description || null, objective: value.objective || null,
  archived: Boolean(value.archived), createdAt: value.created_at || null, updatedAt: value.updated_at || null,
}) : null

const toVersion = value => value ? ({
  id: value.id, programId: value.program_id, versionNumber: value.version_number,
  weeklyPlan: value.weekly_plan || {}, workoutTitles: value.workout_titles || {},
  publishedAt: value.published_at || null, createdAt: value.created_at || null,
}) : null

const toNote = value => ({ body: value?.body || '', updatedAt: value?.updated_at || null })
const toStudentNoteEntry = value => {
  if (!value || typeof value.id !== 'string' || !value.id || typeof value.body !== 'string' || value.body.length > 2000 || typeof value.created_at !== 'string' || !Number.isFinite(Date.parse(value.created_at))) throw new Error('invalid-private-note')
  return { id: value.id, body: value.body, createdAt: value.created_at }
}

const toProfile = value => value ? ({
  userId: value.professional_user_id,
  professionalName: value.professional_name,
  bio: value.bio,
  specialties: value.specialties || [],
  verificationStatus: value.verification_status,
}) : null

const toClientSummary = value => ({
  studentUserId: value?.student_user_id || null,
  displayName: value?.display_name || 'Aluno',
  avatarRef: value?.avatar_ref || null,
  relationshipCreatedAt: value?.relationship_created_at || null,
  activeAssignmentId: value?.active_assignment_id || null,
  programId: value?.program_id || null,
  programTitle: value?.program_title || null,
  versionId: value?.version_id || null,
  versionNumber: value?.version_number || null,
  lastExecutionAt: value?.last_execution_at || null,
  lastExecutionStatus: value?.last_execution_status || null,
})

const toClientDetail = value => value ? ({
  profile: value.profile || {},
  weightHistory: value.weight_history || [],
  measurements: value.measurements || [],
  studentUserId: value.student_user_id || null,
  displayName: value.display_name || 'Aluno',
  avatarRef: value.avatar_ref || null,
  relationshipCreatedAt: value.relationship_created_at || null,
  assignments: value.assignments || [],
  executions: value.executions || [],
}) : null

const toStudentProfessional = value => ({
  professionalId: value?.professional_user_id || null,
  relationshipId: value?.relationship_id || null,
  professionalName: value?.professional_name || 'Profissional',
  bio: value?.bio || null,
  specialties: value?.specialties || [],
  cityRegion: value?.city_region || null,
  registrationType: value?.registration_type || null,
  registrationNumber: value?.registration_number || null,
  verificationStatus: value?.verification_status || 'unverified',
  linkedAt: value?.linked_at || null,
  activeProgramTitle: value?.active_program_title || null,
  receivedCount: Number(value?.received_count || 0),
})

const toStudentProfessionalDetail = value => value ? ({
  professional: toStudentProfessional(value.professional),
  relationship: {
    id: value.relationship?.id || null,
    status: value.relationship?.status || null,
    linkedAt: value.relationship?.linked_at || null,
  },
  materials: (value.materials || []).map(material => ({
    assignmentId: material.assignment_id,
    libraryPlanId: material.library_plan_id || null,
    programId: material.program_id,
    versionId: material.version_id,
    title: material.title,
    description: material.description || null,
    objective: material.objective || null,
    status: material.status,
    versionNumber: material.version_number,
    publishedAt: material.published_at,
    assignedAt: material.assigned_at,
    weeklyPlan: material.weekly_plan || {},
    workoutTitles: material.workout_titles || {},
  })),
  executions: value.executions || [],
}) : null

export function createProfessionalWorkflowRepository({ client = undefined } = {}) {
  const rpc = async (name, args) => {
    if (['publish_program_version', 'publish_program_version_with_titles'].includes(name)) {
      const validation = validateAvailableWeeklyPlan(args.p_weekly_plan)
      if (!validation.ok) throw new Error(validation.error)
    }
    if (!client?.rpc) throw new Error('supabase-unavailable')
    const owner = getInsightsAccount(), operation = crypto.randomUUID(), started = performance.now()
    const monitored = ['request_professional_link','accept_professional_link_request','accept_professional_invite','apply_library_plan','send_student_plan']
    if (monitored.includes(name) && name !== 'apply_library_plan') trackInsight(name === 'request_professional_link' ? 'professional_link_requested' : 'professional_step_completed',{flow:'professional',action:name,operation_id:operation,journey_id:args.p_request_id || operation,step:['request_professional_link','accept_professional_invite'].includes(name)?'start':undefined,outcome:'attempted'})
    const { data, error, status } = await client.rpc(name, args)
    if (error) {
      if (monitored.includes(name) && owner === getInsightsAccount() && navigator.onLine !== false) trackInsight('action_failed',{flow:name==='apply_library_plan'?'plan_selection':'professional',action:name,operation_id:operation,error_category:'request_failed'})
      throw serviceError(error, status)
    }
    if (owner && monitored.includes(name) && owner === getInsightsAccount()) {
      const source = Array.isArray(data) ? data[0] : data
      const entity = args.p_request_id || (name === 'apply_library_plan' ? args.p_plan_id : name === 'request_professional_link' ? source?.id : source?.relationship_id || source?.id)
      const kind = args.p_request_id || name === 'request_professional_link' ? 'request' : name === 'apply_library_plan' ? 'plan' : 'relationship'
      if (entity) void client.rpc('insights_link_context',{p_kind:kind,p_id:entity}).then(result=>{
        if (result.error || !result.data || owner !== getInsightsAccount()) return
        const journey = result.data
        const steps = name === 'request_professional_link' ? ['start','sent','received'] : name === 'apply_library_plan' ? ['selected'] : name === 'accept_professional_invite' ? ['sent','received','linked'] : name.startsWith('accept_') ? ['linked'] : ['available']
        for (const step of steps) trackInsight(name==='apply_library_plan'?'professional_plan_selected':'professional_step_completed',{flow:'professional',step,journey_id:journey,operation_id:operation,outcome:'server_confirmed'})
      }).catch(()=>{})
      const journey = undefined
      const event = name === 'apply_library_plan' ? 'professional_plan_selected' : name === 'request_professional_link' ? 'professional_link_requested' : name.startsWith('accept_') ? 'professional_link_established' : 'professional_step_completed'
      if(name!=='apply_library_plan') trackInsight(event,{flow:'professional',action:name,operation_id:operation,journey_id:journey,step:name === 'request_professional_link' ? 'sent' : name === 'apply_library_plan' ? 'selected' : name.startsWith('accept_') ? 'linked' : 'available',outcome:'server_confirmed',duration_ms:performance.now()-started})
    }
    return data
  }
  const read = async (table, query) => {
    if (!client?.from) throw new Error('supabase-unavailable')
    const response = await query(client.from(table))
    if (response?.error) throw response.error
    return response.data || []
  }
  const relationships = userId => read('professional_student_relationships', q => q.select('*').or(`professional_user_id.eq.${userId},student_user_id.eq.${userId}`).order('created_at', { ascending: false }).limit(500))
  const professionalRole = userId => read('user_roles', q => q.select('role').eq('user_id', userId)).then(rows => rows.some(row => row.role === 'professional'))
  const invites = async () => {
    const columns = 'id,kind,code,status,created_at,accepted_at,is_personal,is_custom'
    const [personal, generated] = await Promise.all([
      read('professional_invites', q => q.select(columns).eq('is_personal', true).limit(1)),
      rpc('professional_generated_invites', {}),
    ])
    return [...personal, ...generated]
  }
  const createInvite = kind => rpc('create_professional_invite', { p_kind: kind || 'code' })
  const savePersonalInviteCode = async code => {
    try { return await rpc('save_professional_personal_invite', { p_code: code }) }
    catch (cause) {
      if (cause?.code === 'P0001' || cause?.message === 'code_taken') throw new Error('professional-invite-code-taken')
      throw cause
    }
  }
  const previewInvite = code => rpc('preview_professional_invite', { p_code: code })
  const acceptInvite = code => rpc('accept_professional_invite', { p_code: code })
  const requestLink = code => rpc('request_professional_link', { p_code: code }).then(toLinkRequest)
  const linkRequests = () => rpc('professional_link_requests_page', {}).then(value => ({ items: value.items.map(toLinkRequest), total: countOrUnknown(value.total) }))
  const linkRequestDetail = id => rpc('professional_link_request_detail', { p_request_id: id }).then(toLinkRequest)
  const linkRequestHistory = async (professionalUserId, { offset = 0, limit = 20 } = {}) => {
    if (!professionalUserId || !Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) || limit < 1 || limit > 25) throw new Error('invalid-request-history-page')
    // Participant RLS also permits students to read their own rows. Scope this view
    // explicitly to the signed-in professional and hydrate only this small page.
    const rows = await read('professional_link_requests', q => q.select('id').eq('professional_user_id', professionalUserId).neq('status', 'pending').order('resolved_at', { ascending: false }).order('id', { ascending: false }).range(offset, offset + limit))
    const items = await Promise.all(rows.slice(0, limit).map(row => linkRequestDetail(row.id)))
    return { items, offset, hasMore: rows.length > limit, total: null }
  }
  const acceptLinkRequest = id => rpc('accept_professional_link_request', { p_request_id: id })
  const cancelLinkRequest = id => rpc('cancel_professional_link_request', { p_request_id: id })
  const rejectLinkRequest = id => rpc('reject_professional_link_request', { p_request_id: id })
  const studentLinkRequests = () => rpc('student_link_requests', {}).then(rows => rows.map(toLinkRequest))
  const relationshipCycles = studentId => rpc('professional_relationship_cycles', { p_student_id: studentId })
  const historicalClientDetail = studentId => rpc('professional_historical_student_detail', { p_student_id: studentId }).then(value => value ? ({ ...toClientDetail(value), notes: (value.notes || []).map(toStudentNoteEntry) }) : null)
  const revokeRelationship = id => rpc('revoke_professional_relationship', { p_relationship_id: id })
  const revokeInvite = id => rpc('revoke_professional_invite', { p_invite_id: id })
  const deleteInvite = id => rpc('delete_revoked_professional_invite', { p_invite_id: id })
  const programs = () => read('programs', q => q.select('*').order('updated_at', { ascending: false }).limit(500))
  const program = id => read('programs', q => q.select('*').eq('id', id).limit(1)).then(rows => rows[0] || null)
  const versions = programId => read('program_versions', q => q.select('*').eq('program_id', programId).order('version_number', { ascending: false }).limit(100))
  const version = versionId => read('program_versions', q => q.select('*').eq('id', versionId)).then(rows => rows[0] || null)
  const createProgram = (_userId, title, description = '') => rpc('create_program', { p_title: title.trim(), p_description: description.trim() || null })
  const updateProgram = (programId, { title, description = '', archived = false }) => rpc('update_program', { p_program_id: programId, p_title: title.trim(), p_description: description.trim() || null, p_archived: archived })
  const publishVersion = (programId, weeklyPlan) => rpc('publish_program_version', { p_program_id: programId, p_weekly_plan: weeklyPlan })
  const updateProgramMetadata = ({ programId, title, description = '', objective = '' }) => rpc('update_program_metadata', { p_program_id: programId, p_title: title.trim(), p_description: description.trim() || null, p_objective: objective.trim() || null }).then(toProgram)
  const publishProgramDraft = ({ programId, weeklyPlan, workoutTitles = {} }) => rpc('publish_program_version_with_titles', { p_program_id: programId, p_weekly_plan: weeklyPlan, p_workout_titles: workoutTitles }).then(toVersion)
  const duplicateProgram = ({ programId, versionId = null, title }) => rpc('duplicate_professional_program', { p_program_id: programId, p_version_id: versionId, p_title: title.trim() }).then(value => ({ program: toProgram(value?.program), version: toVersion(value?.version) }))
  const deleteProgram = async programId => {
    try { await rpc('delete_professional_program', { p_program_id: programId }) }
    catch (cause) {
      if (cause?.code === 'P0001' || cause?.message === 'program_in_use') throw new Error('professional-program-in-use')
      throw cause
    }
  }
  const studentNote = studentId => rpc('professional_student_note', { p_student_id: studentId }).then(toNote)
  const saveStudentNote = ({ studentId, body }) => rpc('save_professional_student_note', { p_student_id: studentId, p_body: body }).then(toNote)
  const studentNotes = studentId => rpc('list_professional_student_notes', { p_student_id: studentId }).then(value => {
    if (!Array.isArray(value)) throw new Error('invalid-private-note-list')
    return value.map(toStudentNoteEntry)
  })
  const addStudentNote = ({ studentId, body }) => rpc('add_professional_student_note', { p_student_id: studentId, p_body: body }).then(toStudentNoteEntry)
  const dashboardSummary = ({ localDate, timeZone }) => rpc('professional_dashboard_summary', { p_local_date: localDate, p_timezone: timeZone }).then(value => ({ activeStudents: countOrUnknown(value.active_students), attentionStudents: countOrUnknown(value.attention_students), todayWorkouts: countOrUnknown(value.today_workouts), activePrograms: countOrUnknown(value.active_programs), pendingInvites: countOrUnknown(value.pending_invites), today: (value.today || []).map(item => ({ ...toStudentSummary(item), dayKey: item.day_key, workoutTitle: item.workout_title, status: item.status, executionId: item.execution_id || null })), recentActivity: (value.recent_activity || []).map(toExecution) }))
  const studentPage = ({ search = '', status = 'all', offset = 0, limit = 30 } = {}) => rpc('professional_students_page', { p_search: search.trim(), p_status: status, p_offset: offset, p_limit: limit }).then(value => toPage(value, toStudentSummary))
  const programPage = ({ search = '', archived = null, offset = 0, limit = 20 } = {}) => rpc('professional_programs_page', { p_search: search.trim(), p_archived: archived, p_offset: offset, p_limit: limit }).then(value => toPage(value, toProgramSummary))
  const executionPage = ({ studentId = null, search = '', status = 'all', from = null, to = null, offset = 0, limit = 20, historical = false } = {}) => rpc(historical ? 'professional_historical_executions_page' : 'professional_executions_page', { p_student_id: studentId, p_search: search.trim(), p_status: status, p_from: from, p_to: to, p_offset: offset, p_limit: limit }).then(value => toPage(value, toExecution))
  const assignments = () => read('program_assignments', q => q.select('*').order('created_at', { ascending: false }).limit(500))
  const assignedPrograms = studentId => read('program_assignments', q => q.select('*').eq('student_user_id', studentId).eq('status', 'active').order('created_at', { ascending: false }).limit(500))
  const assign = ({ programId, versionId, studentUserId }) => rpc('assign_program_version', { p_program_id: programId, p_version_id: versionId, p_student_user_id: studentUserId })
  const revokeAssignment = assignmentId => rpc('revoke_program_assignment', { p_assignment_id: assignmentId })
  const executions = () => read('workout_executions', q => q.select('*').order('started_at', { ascending: false }).limit(500))
  const clientSummaries = () => rpc('professional_client_summaries', {}).then(rows => (rows || []).map(toClientSummary))
  const clientDetail = studentUserId => rpc('professional_client_detail', { p_student_user_id: studentUserId }).then(rows => toClientDetail(rows?.[0]))
  const publishProgramVersion = (programId, weeklyPlan) => rpc('publish_program_version', { p_program_id: programId, p_weekly_plan: weeklyPlan })
  const assignProgramVersion = ({ programId, versionId, studentUserId }) => rpc('assign_program_version', { p_program_id: programId, p_version_id: versionId, p_student_user_id: studentUserId })
  const studentOverview = () => rpc('student_program_overview', {}).then(value => {
    if (!value?.version) return value
    const { workout_titles, ...version } = value.version
    return { ...value, version: { ...version, workoutTitles: workout_titles || {} } }
  })
  const studentProfessionals = () => rpc('student_professional_cards', {}).then(rows => (rows || []).map(toStudentProfessional))
  const studentProfessionalDetail = professionalId => rpc('student_professional_detail', { p_professional_user_id: professionalId }).then(rows => toStudentProfessionalDetail(rows?.[0]))
  const planLibrary = (offset = 0) => rpc('athlete_plan_library_page', { p_offset: offset, p_limit: 30 })
  const markLibraryWorkoutSeen = (planId, day, changeVersionId) => rpc('mark_library_workout_seen', { p_plan_id: planId, p_day: day, p_change_version_id: changeVersionId })
  const markProfessionalPlanUpdateSeen = (planId, versionId) => rpc('mark_professional_plan_update_seen', { p_plan_id: planId, p_version_id: versionId })
  const markProfessionalPlanUpdateDaySeen = (planId, versionId, day) => rpc('mark_professional_plan_update_day_seen', { p_plan_id: planId, p_version_id: versionId, p_day: day })
  const applyLibraryPlan = (id, expectedRevision = undefined) => rpc('apply_library_plan', { p_plan_id: id, ...(expectedRevision === undefined ? {} : { p_expected_revision: expectedRevision }) })
  const savePersonalPlan = title => rpc('save_personal_library_plan', { p_title: title })
  const studentPlanDraft = studentId => read('professional_plan_drafts', q => q.select('*').eq('student_id', studentId).limit(1)).then(rows => rows[0] || null)
  const savePlanDraft = (studentId, title, workspace, revision) => rpc('save_student_plan_draft', { p_student_id: studentId, p_title: title, p_workspace: workspace, p_expected_revision: revision })
  const sendPlan = (studentId, revision) => rpc('send_student_plan', { p_student_id: studentId, p_expected_revision: revision })
  return Object.freeze({ requestLink, linkRequests, linkRequestDetail, linkRequestHistory, acceptLinkRequest, rejectLinkRequest, cancelLinkRequest, studentLinkRequests, relationshipCycles, historicalClientDetail, program, planLibrary, markLibraryWorkoutSeen, markProfessionalPlanUpdateSeen, markProfessionalPlanUpdateDaySeen, applyLibraryPlan, savePersonalPlan, studentPlanDraft, savePlanDraft, sendPlan, toProfile, toClientSummary, toClientDetail, professionalRole, relationships, invites, createInvite, savePersonalInviteCode, previewInvite, acceptInvite, revokeRelationship, revokeInvite, deleteInvite, programs, versions, version, createProgram, updateProgram, publishVersion, updateProgramMetadata, publishProgramDraft, duplicateProgram, deleteProgram, studentNote, saveStudentNote, studentNotes, addStudentNote, dashboardSummary, studentPage, programPage, executionPage, revokeAssignment, assignments, assignedPrograms, assign, executions, clientSummaries, clientDetail, publishProgramVersion, assignProgramVersion, studentOverview, studentProfessionals, studentProfessionalDetail })
}
