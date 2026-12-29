import { guardActiveSessionWrite, canWriteActiveSession } from '../lib/active-session-writer.js'
import { normalizeTrainingCheckinMap } from '../lib/training-checkin-data.js'
import { confirmedPlanState } from '../lib/confirmed-plan.js'
import { ensureBodyIds } from '../lib/body-sync-state.js'
import { migrateLocalState } from '../lib/local-state-migrations.js'
import { create } from 'zustand'
import { registerCustom } from '../lib/exercises.js'
import { DEMO, DEMO_SEEDED, STANDALONE } from '../lib/demo.js'
import { MOBILE, nativeLoad, nativeSave, nativeClear, clearLegacyReminders } from '../lib/mobile.js'
import { annotateStarterRoutines, ensureStarterRoutines, isStarterRoutine } from '../lib/starter.js'
import { DEFAULT_PROFILE, EXPERIENCE_LEVELS, PROFILE_GOALS, normalizeProfile, syncProfileWeightFromBodyweight } from '../lib/profile.js'
import { normalizeBodyMeasurementCheckins, normalizeBodyMeasurementGoals } from '../lib/body-measurements.js'
import { nextStateTimestamp } from '../lib/sync-state.js'
import { ANONYMOUS_SCOPE, resolveLocalScope, storageKeyForScope } from '../lib/local-state-scope.js'
import { readScopedState, writeScopedState } from '../lib/account-cache.js'
import { recordDiagnostic } from '../lib/diagnostics.js'
import { DEFAULT_NOTIFICATION_PREFERENCES, normalizeNotificationPreferences } from '../lib/notification-preferences.js'
import { MASS_UNIT, STATE_SCHEMA_VERSION } from '../lib/mass.js'
import { createSessionRecovery, hasPendingSessionFinalization } from '../lib/session-recovery.js'
import { markPendingDomains } from '../lib/domain-sync-state.js'
import { bindAccountActionStore } from '../lib/account-action-store.js'
import { normalizePwaInstallPrompt } from '../lib/pwa-install-prompt.js'

export const DEF = {
  displayUnit: 'kg', massUnit: MASS_UNIT, stateSchemaVersion: STATE_SCHEMA_VERSION,
  restSec: 90, sound: true, keepAwake: true, lang: 'pt',
  theme: 'dark', accent: 'lime', body: 'male', bodyDiagramChosen: false, targetW: null, menuStyle: 'arc',
  profile: DEFAULT_PROFILE, planMode: 'weekly',
  bodyServerRevision: 0, bodyweight: [], bodyMeasurements: [], bodyMeasurementGoals: {}, routines: [], week: {}, dayPlan: {}, _pendingWorkoutDeletes: [],
  exWeights: {}, workouts: [], active: null, customEx: [], mediaSize: 'mini',
  // effort: which per-set effort scale is logged — 'none' | 'rir' | 'rpe'. null, not 'none', so
  // that a profile which never chose (loaded state is overlaid on DEF, on every path: local,
  // server pull, backup import) still falls back to the `showRir` boolean this replaced and
  // keeps the column it had. See effortOf.
  reminder: { on: false, time: '08:00', tz: null }, effort: null, assignedProgram: null,
  notifications: DEFAULT_NOTIFICATION_PREFERENCES,
  // UX prefs — weighBeforeWorkout defaults true; skipped automatically when already weighed today.
  weighBeforeWorkout: true, onboardingDone: false, onboardingVersion: 0, onboardingDraft: null, simpleMode: true, seenTips: {}, pwaInstallPrompt: null, pendingProfessionalEvents: [], professionalProgramDrafts: {}
}
const clone = o => JSON.parse(JSON.stringify(o))
const uuidOrNull = value => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || '')) ? value : null

const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {}

// Older installations may have training history without a personal-profile object.
function legacyHasPersonalData(state) {
  if (state.onboardingDone || state.active) return true
  if ((state.workouts || []).length || (state.bodyweight || []).length || (state.bodyMeasurements || []).length || (state.customEx || []).length) return true
  return (state.routines || []).some(routine => !isStarterRoutine(routine))
}

export function normalizeState(source) {
  const raw = migrateLocalState(source)
  const state = Object.assign(clone(DEF), raw)
  state.displayUnit = state.displayUnit === 'lb' ? 'lb' : 'kg'
  if (state.trainingCheckIns !== undefined) state.trainingCheckIns = normalizeTrainingCheckinMap(state.trainingCheckIns)
  state.massUnit = MASS_UNIT
  state.stateSchemaVersion = STATE_SCHEMA_VERSION
  delete state.unit
  state.bodyweight = Array.isArray(state.bodyweight) ? state.bodyweight : []
  state._pendingWorkoutDeletes = Array.isArray(state._pendingWorkoutDeletes) ? state._pendingWorkoutDeletes : []
  state.bodyMeasurements = normalizeBodyMeasurementCheckins(state.bodyMeasurements)
  Object.assign(state, ensureBodyIds(state))
  state.bodyServerRevision = Number.isSafeInteger(state.bodyServerRevision) && state.bodyServerRevision >= 0 ? state.bodyServerRevision : 0
  state.bodyMeasurementGoals = normalizeBodyMeasurementGoals(state.bodyMeasurementGoals)
  state.routines = Array.isArray(state.routines) ? state.routines : []
  state.workouts = Array.isArray(state.workouts) ? state.workouts : []
  state.customEx = Array.isArray(state.customEx) ? state.customEx : []
  state.pendingProfessionalEvents = Array.isArray(state.pendingProfessionalEvents) ? state.pendingProfessionalEvents : []
  state.professionalProgramDrafts = object(state.professionalProgramDrafts)
  state.week = object(state.week)
  state.dayPlan = object(state.dayPlan)
  state.exWeights = object(state.exWeights)
  state._pendingSync = object(state._pendingSync)
  state.planMode = state.planMode === 'daily' ? 'daily' : 'weekly'
  state.menuStyle = state.menuStyle === 'bar' ? 'bar' : 'arc'
  state.notifications = normalizeNotificationPreferences(raw.notifications, raw.reminder)
  state.profile = normalizeProfile(raw.profile, state.body)
  // The Settings body-diagram choice also drives the 3D avatar. States saved
  // before the explicit flag existed only carry `body`; when it already
  // differs from the registered profile sex, that difference can only come
  // from the user picking the other diagram in Settings, so honour it as
  // the explicit choice instead of silently reverting their avatar.
  state.bodyDiagramChosen = raw.bodyDiagramChosen === true
    || (['male', 'female'].includes(raw.body) && ['male', 'female'].includes(raw.profile?.sex) && raw.body !== raw.profile.sex)
  state.pwaInstallPrompt = normalizePwaInstallPrompt(raw.pwaInstallPrompt)
  syncProfileWeightFromBodyweight(state)

  if (legacyHasPersonalData(raw)) {
    state.profile.startWeight = state.profile.startWeight || state.bodyweight[0]?.w || null
  }
  const completedAt = typeof state.profile.completedAt === 'number' ? state.profile.completedAt : Date.parse(state.profile.completedAt)
  const savedTrainingProfile = !state.onboardingDraft && state.profile.name
    && PROFILE_GOALS.includes(state.profile.goal) && EXPERIENCE_LEVELS.includes(state.profile.experience)
    && Number.isFinite(state.profile.startWeight) && state.profile.startWeight > 0
  // Optional body data never invalidates a completed training or coaching account.
  // Persisted training fields (separate from draft answers) and completion timestamps
  // repair older snapshots whose boolean was cleared by the former mandatory fields.
  if (state.onboardingDone || savedTrainingProfile || (!state.onboardingDraft && state.profile.name && Number.isFinite(completedAt) && completedAt > 0)) {
    state.onboardingDone = true
    state.onboardingVersion = 1
  }

  annotateStarterRoutines(state)
  if (!state.onboardingDone && !state.routines.length) ensureStarterRoutines(state)
  return state
}

function loadState(scope = ANONYMOUS_SCOPE) {
  return normalizeState(readScopedState(scope, localStorage, DEF).state)
}

const hasData = st => !!(
  st?.onboardingDone || st?.active || st?.profile?.name
  || (st?.workouts || []).length || (st?.bodyweight || []).length || (st?.bodyMeasurements || []).length || (st?.customEx || []).length
  || (st?.routines || []).some(routine => !isStarterRoutine(routine))
)

export const useStore = create((set, get) => {
  let activeScope = ANONYMOUS_SCOPE
  let scopeGeneration = 0
  let assignedProgramGeneration = 0
  let saveTm = null
  let sessionRecovery = null
  let sessionRecoveryAccountId = null
  let releaseSessionRecoveryAuth = null
  let accountSyncRetry = null
  let accountSyncConfirmedPlan = null
  let accountSyncBeginPlan = null
  const disposeSessionRecovery = () => {
    releaseSessionRecoveryAuth?.()
    releaseSessionRecoveryAuth = null
    sessionRecovery?.dispose()
    sessionRecovery = null
    sessionRecoveryAccountId = null
  }
  const scopeToken = () => ({ scope: activeScope, generation: scopeGeneration })
  const isCurrent = token => token.generation === scopeGeneration && token.scope === activeScope
  const persistenceResult = (ok, error = 'local-write-failed') => {
    if (!ok) recordDiagnostic('storage-error')
    set({ persistence: { state: ok ? 'saved' : 'error', error: ok ? null : error } })
  }
  const saveNative = (scope, state, generation) => {
    const pending = nativeSave(scope, clone(state)).then(ok => {
      if (generation === scopeGeneration && scope === activeScope && (ok === false || get().persistence.state !== 'error' || get().persistence.error === 'native-write-failed')) persistenceResult(ok !== false, 'native-write-failed')
      return ok !== false
    })
    return pending
  }

  // Mobile build: mirror the state into a file in the app's data directory (survives WebView
  // storage eviction). Notification schedules are maintained by their dedicated client.
  const nativePersist = (scope = activeScope, generation = scopeGeneration) => {
    clearTimeout(saveTm)
    saveTm = setTimeout(() => {
      saveTm = null
      if (generation !== scopeGeneration || scope !== activeScope) return
      saveNative(scope, get().S, generation)
    }, 800)
  }

  const persist = (S, dirty = true) => {
    const guarded = guardActiveSessionWrite(get().S, S, storageKeyForScope(activeScope), localStorage, normalizeState)
    if (!guarded) { persistenceResult(false); return false }
    S = ensureBodyIds(guarded)
    const scope = activeScope
    const generation = scopeGeneration
    const previousAssignment = get().S?.assignedProgram
    if (['assignmentId', 'versionId', 'programId'].some(key => previousAssignment?.[key] !== S.assignedProgram?.[key])) assignedProgramGeneration++
    if (dirty) {
      S._ts = nextStateTimestamp(get().S?._ts)
      if (scope.kind === 'account') markPendingDomains(get().S, S)
    }
    registerCustom(S.customEx)
    let ok = writeScopedState(scope, S, localStorage)
    set({ S })
    persistenceResult(ok)
    if (MOBILE) nativePersist(scope, generation)
    return ok
  }

  // Flush the native file mirror before a mobile WebView is suspended.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return
    if (MOBILE && saveTm) {
      clearTimeout(saveTm)
      saveTm = null
      saveNative(activeScope, get().S, scopeGeneration)
    }
  })

  const clearLocalSessionContext = () => {
    localStorage.removeItem('gym_dirty')
    localStorage.removeItem('gym_sync_conflict')
  }

  const appEntryKey = scope => scope.kind === 'account'
    ? `fpp_app_entered:${scope.userId}`
    : 'fpp_app_entered:anonymous'

  const ensureSessionRecoveryDraft = () => {
    if (!sessionRecovery) return false
    if (sessionRecovery.getDraft()) return true
    const active = get().S.active
    if (!active) return false
    get().startSessionRecovery(active)
    return !!sessionRecovery.getDraft()
  }

  return {
    S: (() => { const s = loadState(); registerCustom(s.customEx); return s })(),
    ready: false,
    persistence: { state: 'saved', error: null },
    accountSync: { state: 'saved', pending: 0, error: null },
    accountHistory: { accountId: null, state: 'idle', complete: false },
    setAccountHistory(status) { set({ accountHistory: status }) },
    sessionRecovery: { state: 'idle', pending: 0, error: null },
    getActiveLocalScope: () => activeScope,
    reconcileLocalCache() {
      // Called while holding the scope lock, before enabling writes or network flushes.
      const local = readScopedState(activeScope, localStorage, DEF)
      if (!['valid', 'missing'].includes(local.status)) { persistenceResult(false, 'invalid-local-cache'); return false }
      if (local.status === 'missing') return true
      const restored = normalizeState(local.state)
      disposeSessionRecovery()
      assignedProgramGeneration++
      registerCustom(restored.customEx)
      set({ S: restored })
      return true
    },
    setAccountSyncStatus(status) { set({ accountSync: status }) },
    configureAccountSync(retry, acceptConfirmedPlan = null, beginPlan = null) { accountSyncRetry = retry; accountSyncConfirmedPlan = acceptConfirmedPlan; accountSyncBeginPlan = beginPlan },
    beginAccountPlanApplication(token) {
      if (!isCurrent(token) || activeScope.kind !== 'account') throw new Error('account-scope')
      if (get().S._pendingSync?.plan) throw new Error('pending-plan')
      return accountSyncBeginPlan?.() || { base: structuredClone(get().S), release: () => {} }
    },
    acceptConfirmedAccountPlan(data, token, context = undefined) {
      if (!isCurrent(token) || activeScope.kind !== 'account') return false
      const saved = context?.base ? readScopedState(activeScope, localStorage, DEF) : null
      const cached = saved?.status === 'valid' && saved.state._pendingSync?.plan && (saved.state._ts || 0) > (context.base._ts || 0) ? normalizeState(saved.state) : undefined
      const confirmedContext = context ? { ...context, cached } : undefined
      if (accountSyncConfirmedPlan) return accountSyncConfirmedPlan(data, confirmedContext)
      get().replaceState(confirmedPlanState(get().S, data, context?.base, cached), false)
      return true
    },
    retryAccountSync() { return accountSyncRetry?.() || Promise.resolve() },
    releaseAccountSync() { accountSyncRetry = null; accountSyncConfirmedPlan = null; accountSyncBeginPlan = null; set({ accountSync: { state: 'saved', pending: 0, error: null } }) },
    getScopeToken: scopeToken,
    isScopeCurrent: isCurrent,
    // Reads share this generation across Shell and management. Every persisted assignment
    // replacement/clear invalidates older snapshots. Confirmed reads and successful
    // unlink also invalidate when the local assignment happens to remain unchanged.
    getAssignedProgramReadToken: () => ({ ...scopeToken(), assignmentGeneration: assignedProgramGeneration }),
    isAssignedProgramReadCurrent: (token, userId) => isCurrent(token) && token.scope.kind === 'account' && token.scope.userId === userId && token.assignmentGeneration === assignedProgramGeneration,
    invalidateAssignedProgramReads(token) {
      if (isCurrent(token)) assignedProgramGeneration++
    },
    configureSessionRecovery(repository, accountId) {
      if (activeScope.kind !== 'account' || activeScope.userId !== accountId) return null
      if (sessionRecovery && sessionRecoveryAccountId === accountId) return sessionRecovery
      disposeSessionRecovery()
      sessionRecoveryAccountId = accountId
      sessionRecovery = createSessionRecovery({
        repository,
        accountId,
        onStatus: status => {
          if (activeScope.kind === 'account' && activeScope.userId === accountId && sessionRecoveryAccountId === accountId) {
            set({ sessionRecovery: { error: null, ...status } })
          }
        },
      })
      const recovery = sessionRecovery
      releaseSessionRecoveryAuth = repository.onAuthRestored?.(() => {
        // Leave the auth callback before making a new Supabase request.
        setTimeout(() => {
          if (canWriteActiveSession(storageKeyForScope(activeScope)) && sessionRecovery === recovery && activeScope.kind === 'account' && activeScope.userId === accountId) void recovery.flush()
        }, 0)
      }) || null
      const draft = sessionRecovery.getDraft()
      set({ sessionRecovery: draft
        ? { state: hasPendingSessionFinalization(draft) ? 'waiting' : 'saved', pending: draft.pendingOperations.length, error: null }
        : { state: 'idle', pending: 0, error: null } })
      return sessionRecovery
    },
    releaseSessionRecovery(accountId) {
      if (sessionRecoveryAccountId !== accountId) return
      disposeSessionRecovery()
      accountSyncRetry = null
      accountSyncConfirmedPlan = null
      accountSyncBeginPlan = null
      set({ sessionRecovery: { state: 'idle', pending: 0, error: null } })
    },
    flushSessionRecovery() {
      if (!canWriteActiveSession(storageKeyForScope(activeScope))) return Promise.resolve({ state: 'waiting', pending: 0 })
      return sessionRecovery?.flush() || Promise.resolve({ state: 'idle', pending: 0 })
    },
    hasPendingSessionCompletion() {
      return hasPendingSessionFinalization(sessionRecovery?.getDraft())
    },
    takeOverSessionRecovery() {
      if (!canWriteActiveSession(storageKeyForScope(activeScope))) return Promise.resolve({ state: 'waiting', pending: 0 })
      return sessionRecovery?.takeOver() || Promise.resolve({ state: 'idle', pending: 0 })
    },
    replaceRemoteActiveSession() {
      if (!canWriteActiveSession(storageKeyForScope(activeScope))) return Promise.resolve({ state: 'waiting', pending: 0 })
      return sessionRecovery?.replaceRemoteActive() || Promise.resolve({ state: 'idle', pending: 0 })
    },
    startSessionRecovery(active) {
      if (!canWriteActiveSession(storageKeyForScope(activeScope))) return Promise.resolve({ state: 'waiting', pending: 0 })
      if (!sessionRecovery || !active) return Promise.resolve({ state: 'idle', pending: 0 })
      const prescriptionSnapshot = {
        ...(active.periodization ? { periodization: structuredClone(active.periodization) } : {}),
        ...(active.comparison ? { comparison: clone(active.comparison) } : {}),
        ...(active.flex ? { flex: clone(active.flex) } : {}),
        ...(active.prescribedEntries ? { prescribedEntries: clone(active.prescribedEntries) } : {}),
        name: active.name || '',
        bodyweightKg: active.bw ?? null,
        massUnit: MASS_UNIT,
        exercises: (active.entries || []).map(entry => ({
          id: entry.id,
          ...(entry.muscleSnapshot ? { muscleSnapshot: clone(entry.muscleSnapshot) } : {}),
          ...(entry.sg ? { sg: entry.sg } : {}),
          target: clone(entry.target || {}),
          plan: entry.plan ? clone(entry.plan) : null,
        })),
      }
      return sessionRecovery.start({
        sessionId: active.id,
        prescriptionSnapshot,
        routineId: uuidOrNull(active.routineId),
        assignmentId: uuidOrNull(active.assignmentId),
      })
    },
    queueSessionOperation({ kind = 'set_upserted', payload, operationId = crypto.randomUUID() }) {
      if (!canWriteActiveSession(storageKeyForScope(activeScope))) return Promise.resolve({ state: 'waiting', pending: 0 })
      if (!ensureSessionRecoveryDraft()) return Promise.resolve({ state: 'idle', pending: 0 })
      return sessionRecovery.enqueue({ operationId, kind, payload: { ...clone(payload || {}), massUnit: MASS_UNIT } })
    },
    completeSessionRecovery(payload, operationId = crypto.randomUUID()) {
      if (!canWriteActiveSession(storageKeyForScope(activeScope))) return Promise.resolve({ state: 'waiting', pending: 0 })
      if (!ensureSessionRecoveryDraft()) return Promise.resolve({ state: 'idle', pending: 0 })
      return sessionRecovery.complete({ operationId, kind: 'session_completed', payload: { ...clone(payload || {}), massUnit: MASS_UNIT } })
    },
    abandonSessionRecovery(payload, operationId = crypto.randomUUID()) {
      if (!canWriteActiveSession(storageKeyForScope(activeScope))) return Promise.resolve({ state: 'waiting', pending: 0 })
      if (!ensureSessionRecoveryDraft()) return { state: 'idle', pending: 0 }
      return sessionRecovery.abandon({ operationId, kind: 'session_abandoned', payload: { ...clone(payload || {}), massUnit: MASS_UNIT } })
    },
    clearSessionRecovery() {
      if (!canWriteActiveSession(storageKeyForScope(activeScope))) return
      return sessionRecovery?.clear() || { state: 'idle', pending: 0 }
    },
    async flushPersistence() {
      clearTimeout(saveTm); saveTm = null
      const token = scopeToken()
      const guarded = guardActiveSessionWrite(get().S, get().S, storageKeyForScope(activeScope), localStorage, normalizeState)
      if (!guarded) return false
      let ok = writeScopedState(activeScope, guarded, localStorage)
      if (MOBILE) ok = await saveNative(activeScope, get().S, scopeGeneration) && ok
      if (isCurrent(token)) persistenceResult(ok)
      return ok
    },

    async activateLocalScope(userId) {
      const scope = resolveLocalScope(userId)
      if (MOBILE && saveTm) saveNative(activeScope, get().S, scopeGeneration)
      const generation = ++scopeGeneration
      activeScope = scope
      disposeSessionRecovery()
      clearTimeout(saveTm); saveTm = null
      const local = readScopedState(scope, localStorage, DEF)
      const restored = normalizeState(local.state)
      if (local.status === 'valid' && canWriteActiveSession(storageKeyForScope(scope))) writeScopedState(scope, restored, localStorage)
      const pendingSync = ['plan', 'body', 'preferences'].filter(domain => restored._pendingSync?.[domain]).length
      set({ S: restored, accountHistory: { accountId: scope.userId, state: 'idle', complete: false }, ready: false, persistence: { state: local.status === 'invalid' || local.status === 'error' ? 'error' : 'saved', error: local.status === 'invalid' ? 'invalid-local-cache' : local.status === 'error' ? 'local-read-failed' : null }, accountSync: { state: pendingSync ? 'queued' : 'saved', pending: pendingSync, error: null }, sessionRecovery: { state: 'idle', pending: 0, error: null } })
      if (MOBILE) {
        const nativeState = await nativeLoad(scope)
        if (generation !== scopeGeneration || scope !== activeScope) return false
        if (nativeState && Number(nativeState._ts || 0) > Number(get().S._ts || 0)) {
          set({ S: normalizeState(nativeState) })
          let ok = writeScopedState(scope, get().S, localStorage)
          persistenceResult(ok)
        }
      }
      return true
    },

    // Mutate a draft of S via producer fn, then persist it in the active local scope.
    update(mut) {
      const S = clone(get().S)
      mut(S)
      return persist(S)
    },
    replaceState(S, dirty = true) {
      const next = normalizeState(S)
      next.pendingProfessionalEvents = next.pendingProfessionalEvents.filter(event => activeScope.kind === 'account' && event.accountId === activeScope.userId)
      return persist(next, dirty)
    },

    isGuest: () => localStorage.getItem('gym_guest') === '1',
    setGuest(v) { if (v) localStorage.setItem('gym_guest', '1'); else localStorage.removeItem('gym_guest'); set({}) },
    isAppEntered: () => localStorage.getItem(appEntryKey(activeScope)) === '1'
      || (activeScope.kind === 'anonymous' && localStorage.getItem('gym_guest') === '1' && hasData(get().S)),
    enterApp() {
      localStorage.setItem(appEntryKey(activeScope), '1')
      if (activeScope.kind === 'anonymous') localStorage.setItem('gym_guest', '1')
      set({})
    },
    leaveApp() {
      localStorage.removeItem(appEntryKey(activeScope))
      if (activeScope.kind === 'anonymous') localStorage.removeItem('gym_guest')
      set({})
    },
    clearAnonymousState() {
      if (!get().clearLocalScope(null)) return false
      localStorage.removeItem('gym_guest')
      localStorage.removeItem('fpp_app_entered:anonymous')
      localStorage.removeItem('gym_dirty')
      localStorage.removeItem('gym_sync_conflict')
      set({})
      return true
    },
    clearLocalScope(userId = null) {
      const scope = resolveLocalScope(userId)
      const currentScope = scope.kind === activeScope.kind && scope.userId === activeScope.userId
      if (currentScope) { ++scopeGeneration; activeScope = scope; clearTimeout(saveTm); saveTm = null }
      const empty = normalizeState(DEF)
      empty._ts = nextStateTimestamp(currentScope ? get().S._ts : 0)
      const ok = writeScopedState(scope, empty, localStorage)
      if (!ok) { persistenceResult(false); return false }
      localStorage.removeItem(storageKeyForScope(scope) + ':recovery')
      if (scope.userId) localStorage.removeItem('fpp_active_session_v1:' + scope.userId)
      localStorage.removeItem(appEntryKey(scope))
      if (scope.kind === 'anonymous') localStorage.removeItem('gym_guest')
      if (scope === activeScope || (scope.kind === activeScope.kind && scope.userId === activeScope.userId)) {
        set({ S: empty })
        persistenceResult(ok)
      }
      if (MOBILE) void nativeClear(scope, empty).then(result => { if (currentScope) persistenceResult(result !== false, 'native-clear-failed'); return result })
      return ok
    },

    // Demo build only: drop the seeded example profile back in (Settings → "Reset demo data").
    // Dynamic import so the generator never ships in a self-hosted bundle.
    async resetDemo() {
      const { buildDemoState } = await import('../lib/demoSeed.js')
      localStorage.removeItem('gym_dirty')
      return persist(normalizeState(Object.assign(clone(DEF), buildDemoState())))
    },

    async boot({ supabaseUserId = null } = {}) {
      if (!(await get().activateLocalScope(supabaseUserId))) return
      if (supabaseUserId) get().setGuest(false)
      // Public static deployment: show the product landing page first. Entering the app
      // creates the local guest marker; returning visitors keep going straight to their data.
      if (STANDALONE) {
        set({ ready: true })
        return
      }
      // Mobile build: no backend either — restore from the file mirror (the durable copy;
      // localStorage may have been evicted since the last run) and go straight in.
      if (MOBILE) {
        saveNative(activeScope, get().S, scopeGeneration)
        get().setGuest(!supabaseUserId)
        void clearLegacyReminders()
          set({ ready: true })
        return
      }
      // Static demo build: seed once, then let the landing page introduce the product
      // before the visitor explicitly opens the browser-only example profile.
      if (DEMO) {
        if (!localStorage.getItem(DEMO_SEEDED)) {
          localStorage.setItem(DEMO_SEEDED, '1')
          await get().resetDemo()
        }
        set({ ready: true })
        return
      }
      clearLocalSessionContext()
      set({ ready: true })
    }
  }
})

bindAccountActionStore(() => useStore.getState())

export { hasData }
