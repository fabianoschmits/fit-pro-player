import { getInsightsAccount, trackInsight } from './insights-client.js'
import { beginInsightOperation } from './insights-operation.js'
import {
  parsePlan,
  parseBodyData,
  parseCompletedWorkoutRecords,
  parsePreferences,
  parseWorkoutSession,
  parseActiveWorkoutSession,
} from './training-dto.js'

export class TrainingRepositoryError extends Error {
  constructor(kind, { code = null, retryable = false, cause = undefined } = {}) {
    super(kind, cause ? { cause } : undefined)
    this.name = 'TrainingRepositoryError'
    this.kind = kind
    this.code = code
    this.retryable = retryable
  }
}

function mapError(error) {
  if (error instanceof TrainingRepositoryError) return error
  const message = String(error?.message ?? error ?? '').toLowerCase()
  const code = error?.code ?? null

  if (message.includes('failed to fetch') || message.includes('networkerror') || message.includes('network request')) {
    return new TrainingRepositoryError('offline', { code, retryable: true, cause: error })
  }
  if (code === '40001' && message.includes('stale workout writer')) {
    return new TrainingRepositoryError('stale-writer', { code, cause: error })
  }
  if (code === '40001') {
    return new TrainingRepositoryError('revision-conflict', { code, retryable: true, cause: error })
  }
  if (code === '42501' && message.includes('plan selection changed')) return new TrainingRepositoryError('selection-conflict', { code, cause: error })
  if (code === '42501' && message === 'professional prescription is read only') return new TrainingRepositoryError('professional-prescription-conflict', { code, cause: error })
  if (code === '42501' && message.includes('workout session not found')) return new TrainingRepositoryError('session-missing', { code, retryable: true, cause: error })
  if (code === '42501' || code === 'PGRST301' || error?.status === 401) return new TrainingRepositoryError('forbidden', { code, cause: error })
  if (code === '55000') return new TrainingRepositoryError('finalized', { code, cause: error })
  if (code === '23505') return new TrainingRepositoryError('active-session', { code, cause: error })
  return new TrainingRepositoryError('request-failed', { code, retryable: Number(error?.status) >= 500, cause: error })
}

function parseResponse(parser, value, accountId) {
  try {
    return parser(value, accountId)
  } catch (cause) {
    throw new TrainingRepositoryError('invalid-response', { cause })
  }
}

function nullableUuid(value) {
  return typeof value === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
    ? value
    : null
}

export function createTrainingRepository({ client, accountId, onHistoryRead = _evidence => {} }) {
  if (!client || typeof client.rpc !== 'function' || typeof accountId !== 'string' || accountId.length === 0) {
    throw new TypeError('invalid-training-repository-scope')
  }

  async function rpc(name, parameters, parser) {
    const report = beginInsightOperation(name, parameters, accountId)
    let result
    try {
      result = await client.rpc(name, parameters)
    } catch (error) {
      report(mapError(error)); throw mapError(error)
    }
    if (result?.error) { const failure = mapError({ ...result.error, status: result.error.status ?? result.status }); report(failure); throw failure }
    const parsed = parseResponse(parser, result?.data, accountId)
    report(null)
    if (name === 'complete_workout_session' && getInsightsAccount() === accountId) void client.rpc('insights_link_context',{p_kind:'session',p_id:parameters.p_session_id}).then(result=>{
      if (!result.error && result.data && getInsightsAccount() === accountId) trackInsight('professional_step_completed',{flow:'professional',step:'first_workout',journey_id:result.data,outcome:'server_confirmed'})
    }).catch(()=>{})
    return parsed
  }

  async function read(query, parser) {
    let result
    try {
      result = await query
    } catch (error) {
      throw mapError(error)
    }
    if (result?.error) throw mapError({ ...result.error, status: result.error.status ?? result.status })
    return parseResponse(parser, result?.data, accountId)
  }


  return {
    onAuthRestored(resume) {
      if (typeof client.auth?.onAuthStateChange !== 'function') return () => {}
      const { data } = client.auth.onAuthStateChange((event, session) => {
        if (['SIGNED_IN', 'TOKEN_REFRESHED'].includes(event) && session?.user?.id === accountId) resume()
      })
      return () => data?.subscription?.unsubscribe?.()
    },

    startSession({ sessionId, prescriptionSnapshot, routineId = null, assignmentId = null }) {
      return rpc('start_workout_session', {
        p_session_id: sessionId,
        p_prescription_snapshot: prescriptionSnapshot,
        p_routine_id: nullableUuid(routineId),
        p_assignment_id: nullableUuid(assignmentId),
      }, parseWorkoutSession)
    },

    appendOperation({ sessionId, writerToken, expectedRevision, operationId, kind, payload }) {
      return rpc('append_workout_operation', {
        p_session_id: sessionId,
        p_writer_token: writerToken,
        p_expected_revision: expectedRevision,
        p_operation_id: operationId,
        p_kind: kind,
        p_payload: payload,
      }, parseWorkoutSession)
    },

    takeOverSession({ sessionId, expectedRevision }) {
      return rpc('take_over_workout_session', {
        p_session_id: sessionId,
        p_expected_revision: expectedRevision,
      }, parseWorkoutSession)
    },

    completeSession({ sessionId, writerToken, expectedRevision, operationId, payload = {} }) {
      return rpc('complete_workout_session', {
        p_session_id: sessionId,
        p_writer_token: writerToken,
        p_expected_revision: expectedRevision,
        p_operation_id: operationId,
        p_payload: payload,
      }, parseWorkoutSession)
    },

    abandonSession({ sessionId, writerToken, expectedRevision, operationId, payload = {} }) {
      return rpc('abandon_workout_session', {
        p_session_id: sessionId,
        p_writer_token: writerToken,
        p_expected_revision: expectedRevision,
        p_operation_id: operationId,
        p_payload: payload,
      }, parseWorkoutSession)
    },

    async loadActiveSession() {
      if (typeof client.from !== 'function') throw new TypeError('training-repository-read-client-required')
      const query = client.from('workout_sessions')
        .select('*')
        .eq('user_id', accountId)
        .eq('status', 'active')
        .maybeSingle()
      const value = await read(query, result => result)
      if (value === null) return null
      const session = parseResponse(parseWorkoutSession, value, accountId)
      if (!session.prescriptionSnapshot.comparison) return session
      const operations = await read(client.from('workout_session_operations')
        .select('session_id,user_id,kind,payload,session_revision')
        .eq('user_id', accountId)
        .eq('session_id', session.id)
        .order('session_revision', { ascending: true })
        .limit(1000), result => result)
      return parseResponse((result, owner) => parseActiveWorkoutSession(value, result, owner), operations, accountId)
    },

    async loadPlan() {
      if (typeof client.from !== 'function') throw new TypeError('training-repository-read-client-required')
      const [routines, schedule] = await Promise.all([
        read(client.from('athlete_routines').select('*').eq('user_id', accountId).order('position', { ascending: true }).limit(200), value => value),
        read(client.from('athlete_schedules').select('*').eq('user_id', accountId).maybeSingle(), value => value),
      ])
      return parseResponse(parsePlan, { routines, schedule }, accountId)
    },

    loadPreferences() {
      if (typeof client.from !== 'function') throw new TypeError('training-repository-read-client-required')
      const query = client.from('account_preferences').select('*').eq('user_id', accountId).maybeSingle()
      return read(query, (value, owner) => value === null
        ? { accountId: owner, revision: 0, displayUnit: 'kg', massUnit: 'kg', stateSchemaVersion: 2, values: {}, updatedAt: null }
        : parsePreferences(value, owner))
    },

    loadBody() {
      return rpc('load_athlete_body', {}, parseBodyData)
    },

    async loadHistory({ limit = 1000 } = {}) {
      if (typeof client.from !== 'function') throw new TypeError('training-repository-read-client-required')
      const [sessions, operations] = await Promise.all([
        read(client.from('workout_sessions')
          .select('*')
          .eq('user_id', accountId)
          .eq('status', 'completed')
          .order('started_at', { ascending: false })
          .limit(limit), value => value),
        read(client.from('workout_session_operations')
          .select('session_id,user_id,kind,payload')
          .eq('user_id', accountId)
          .eq('kind', 'session_completed')
          .order('id', { ascending: false })
          .limit(limit), value => value),
      ])
      const records = parseResponse(parseCompletedWorkoutRecords, { sessions, operations }, accountId)
      // Both reads are capped. A full page cannot establish all-time coverage.
      onHistoryRead({ complete: sessions.length < limit && operations.length < limit && records.every(record => record.workout !== null) })
      return records
    },

    savePreferences({ expectedRevision, displayUnit, values }) {
      return rpc('save_account_preferences', {
        p_expected_revision: expectedRevision,
        p_display_unit: displayUnit,
        p_preferences: values,
      }, parsePreferences)
    },

    saveDetachedPlan({ title, state }) {
      return rpc('store_personal_plan_snapshot', { p_title: title, p_plan: {
        mode: state.planMode, schedule: { week: state.week, dayPlan: state.dayPlan, ...(state.dayPlanScopes ? { dayPlanScopes: state.dayPlanScopes } : {}) },
        routines: state.routines.map(({ id, name, ...prescription }) => ({ id, title: name, prescription })),
      } }, value => value)
    },
    savePlan({ expectedRevision, mode, schedule, routines }) {
      return rpc('save_athlete_plan', {
        p_expected_revision: expectedRevision,
        p_mode: mode,
        p_schedule: schedule,
        p_routines: routines,
      }, parsePlan)
    },

    saveBody({ expectedRevision, weights, measurements }) {
      return rpc('save_athlete_body', { p_expected_revision: expectedRevision, p_weights: weights, p_measurements: measurements }, parseBodyData)
    },

    deleteCompletedWorkout({ sessionId }) {
      return rpc('delete_completed_workout', { p_session_id: sessionId }, value => {
        if (value !== true) throw new TypeError('invalid-workout-deletion-response')
        return true
      })
    },
  }
}
