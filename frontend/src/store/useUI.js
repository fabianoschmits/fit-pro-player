import { canWriteActiveSession, connectActiveSessionWriter } from '../lib/active-session-writer.js'
import { create } from 'zustand'
import { uid } from '../lib/format.js'
import { beep, vibrate } from '../lib/sound.js'
import { t } from '../lib/i18n.js'
import { useStore } from './useStore.js'
import { normalizeNotificationPreferences } from '../lib/notification-preferences.js'
import { MOBILE } from '../lib/mobile.js'
import { scheduleNativeTimer, cancelNativeTimer, nativeTimerOwnsAlert } from '../lib/native-timer-notifications.js'
import { createLiveTimerController, timerRemaining, validTimerContext } from '../lib/live-timer.js'
import { nav } from '../lib/nav.js'
import { storageKeyForScope } from '../lib/local-state-scope.js'
import { syncTimerSurface, endTimerSurface, nextTimerSet } from '../lib/live-timer-native.js'

const timerAlertsEnabled = kind => normalizeNotificationPreferences(useStore.getState().S.notifications, useStore.getState().S.reminder)[kind === 'timed_set' ? 'timedSet' : 'rest']
const scheduleLocalTimer = (kind, endsAt, interactive = true) => {
  if (MOBILE) void scheduleNativeTimer(kind, endsAt, { enabled: timerAlertsEnabled(kind), sound: useStore.getState().S.sound, interactive, timerId: readTimer()?.timerId, sessionId: readTimer()?.sessionId })
  else if (interactive && timerAlertsEnabled(kind)) void requestRestNotificationPermission()
}
const localCompletionSound = (kind, sound) => {
  if (!timerAlertsEnabled(kind) || nativeTimerOwnsAlert(kind)) return
  if (!MOBILE && document.hidden && notificationsSupported() && Notification.permission === 'granted') return
  beep(sound, 880, 0.15); beep(sound, 880, 0.15, 0.25); beep(sound, 1320, 0.4, 0.5)
  vibrate([200, 100, 200])
}

const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window
let requestRestNotificationPermissionP = null

const requestRestNotificationPermission = async () => {
  if (!notificationsSupported()) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  if (!requestRestNotificationPermissionP) {
    requestRestNotificationPermissionP = Notification.requestPermission()
      .then(perm => perm === 'granted')
      .catch(() => false)
      .finally(() => {
        requestRestNotificationPermissionP = null
      })
  }
  return requestRestNotificationPermissionP
}

const maybeRestNotification = async (kind = 'rest', timer) => {
  if (MOBILE) return // OS deadline was scheduled at native timer start.
  if (!timerAlertsEnabled(kind)) return
  if (!notificationsSupported()) return
  if (!document.hidden && document.visibilityState !== 'hidden') return
  if (Notification.permission !== 'granted') return
  try {
    // Android Chrome forbids the Notification constructor (Illegal constructor) - the
    // service-worker registration path is the one that actually pops there.
    const reg = await navigator.serviceWorker?.getRegistration?.()
    if (readTimer()?.timerId !== timer.timerId || !validTimerContext(timer, timerContext())) return
    if (reg?.showNotification) {
      const title = t(kind === 'rest' ? 'Rest over — next set!' : 'Your timed set is complete.')
      await reg.showNotification(title, { body: title, tag: `fpp-timer-${timer.timerId}`, silent: !useStore.getState().S.sound, data: { type: 'fpp-timer', timerId: timer.timerId, revision: timer.revision, href: '/#/workout' } })
      return
    }
    const title = t(kind === 'rest' ? 'Rest over — next set!' : 'Your timed set is complete.')
    new Notification(title, { body: title, tag: `fpp-timer-${timer.timerId}`, silent: !useStore.getState().S.sound, data: { type: 'fpp-timer', timerId: timer.timerId, revision: timer.revision, href: '/#/workout' } })
  } catch {
    // Intentionally ignore: notification APIs vary by browser and policy in edge cases.
  }
}

const closingSheets = new Map()
let toastTm = null
let phaseCallback = null, workCallback = null, completionCallback = null
let heartbeat = null, connectedScope = null, observedSession = null, committing = false
const deviceId = () => {
  const key = 'fpp-timer-device-v1'
  let value = localStorage.getItem(key)
  if (!value) { value = crypto.randomUUID(); localStorage.setItem(key, value) }
  return value
}
const timerContext = () => ({ scopeKey: storageKeyForScope(useStore.getState().getActiveLocalScope()), deviceId: deviceId(), active: useStore.getState().S.active })
const readDisk = () => {
  try {
    const scope = useStore.getState().getActiveLocalScope()
    const parsed = JSON.parse(localStorage.getItem(storageKeyForScope(scope)) || 'null')
    return scope.kind === 'account' ? (parsed?.ownerId === scope.userId ? parsed.state : null) : parsed
  } catch { return null }
}
const readTimer = () => useStore.getState().S.deviceTimer
const readCurrentTimer = () => { const disk = readDisk(); return disk && Object.hasOwn(disk, 'deviceTimer') ? disk.deviceTimer : readTimer() }
const token = () => { const timer = readTimer(); return timer && { timerId: timer.timerId, revision: timer.revision } }
const closeWebAlerts = async (current = null) => {
  try { const registration = await navigator.serviceWorker?.getRegistration(); for (const notification of await registration?.getNotifications() || []) if (notification.tag.startsWith('fpp-timer-') && (!current || notification.data?.timerId !== current.timerId || notification.data?.revision < current.revision)) notification.close() } catch { /* optional API */ }
}
const presentTimer = timer => {
  const valid = validTimerContext(timer, timerContext())
  const shown = valid && ['running', 'done', 'confirmation'].includes(timer.phase)
  const common = shown ? { ...timer, total: timer.totalSeconds, left: timerRemaining(timer), label: timer.label || '' } : null
  if (!shown) { if (useUI.getState().timer || useUI.getState().work) useUI.setState({ timer: null, work: null }) }
  else if (timer.kind === 'rest') useUI.setState({ timer: timer.phase === 'running' ? common : null, work: null })
  else useUI.setState({ timer: null, work: { ...common, phase: timer.phase === 'running' ? timer.kind === 'work_rest' ? 'rest' : 'work' : timer.phase,
    ...(timer.kind === 'work_rest' ? { restLeft: common.left, restTotal: common.total, restEndsAt: timer.endsAt, restStartedAt: timer.startedAt } : {}) } })
  syncHeartbeat()
}
const syncHeartbeat = () => {
  const timer = readTimer()
  const running = useStore.getState().S.active && timer?.phase === 'running' && validTimerContext(timer, timerContext())
  if (running && !heartbeat) heartbeat = setInterval(tickTimer, 1000)
  if (!running && heartbeat) { clearInterval(heartbeat); heartbeat = null }
}
const controller = createLiveTimerController({
  context: timerContext, read: readCurrentTimer, peek: readTimer, now: () => Date.now(), monotonic: () => performance.now(),
  lock: fn => !canWriteActiveSession(timerContext().scopeKey) ? null : navigator.locks?.request ? navigator.locks.request(`fpp-live-timer:${timerContext().scopeKey}`, fn) : fn(),
  commit: (record, ms = 0) => {
    if (!validTimerContext(record, timerContext())) return false
    const store = useStore.getState(), disk = readDisk()
    if (disk && (!disk.active || disk.active.id !== record.sessionId || disk.active.start !== record.sessionStart)) return false
    const state = structuredClone(store.S)
    if (disk?.active) state.active = structuredClone(disk.active)
    state.deviceTimer = record
    state.active.durationMs = Math.max(0, Math.max(Number(state.active.durationMs) || 0, Number(disk?.active?.durationMs) || 0) + ms)
    committing = true
    const ok = store.replaceState(state, false)
    committing = false
    if (ok) {
      if (record.kind === 'timed_set' && record.phase === 'done' && workCallback?.timerId === record.timerId) completionCallback = { ...workCallback, revision: record.revision }
      presentTimer(record)
    }
    else useStore.setState({ S: store.S })
    return ok
  },
  effect: event => {
    const { timer } = event, kind = timer.kind === 'timed_set' ? 'timed_set' : 'rest'
    if (['start', 'adjust'].includes(event.type)) {
      void closeWebAlerts(timer)
      void cancelNativeTimer(kind === 'rest' ? 'timed_set' : 'rest')
      scheduleLocalTimer(kind, timer.endsAt, event.type === 'start')
      void syncTimerSurface(timer, useStore.getState().S)
      return
    }
    void endTimerSurface()
    if (event.recovered || event.type !== 'complete' && event.type !== 'work-complete' || event.confirmed) void cancelNativeTimer(kind)
    if (event.type === 'recover') { void cancelNativeTimer(kind); return }
    if (event.type === 'cancel') { phaseCallback = null; workCallback = null; void closeWebAlerts(); return }
    if (!event.recovered && !event.confirmed && ['complete', 'work-complete'].includes(event.type)) {
      localCompletionSound(kind, useStore.getState().S.sound)
      if (timerAlertsEnabled(kind)) { void maybeRestNotification(kind, timer); if (kind === 'rest') useUI.getState().toast(t('Rest over — next set!')) }
    }
    const callback = event.type === 'work-complete' ? (completionCallback?.timerId === timer.timerId && completionCallback?.revision === timer.revision ? completionCallback : workCallback) : phaseCallback
    completionCallback = null
    if (event.type === 'work-complete') workCallback = null
    else phaseCallback = null
    if (!event.recovered && callback?.timerId === timer.timerId && typeof callback.run === 'function') callback.run(event.seconds)
    else if (timer.kind !== 'timed_set' && ['complete', 'skip'].includes(event.type)) {
      const state = useStore.getState(), active = state.S.active
      if (Number.isInteger(timer.nextEntryIdx) && active?.id === timer.sessionId && active.start === timer.sessionStart && active.entries[timer.nextEntryIdx]?.id === timer.nextExerciseId && !active.entries[timer.nextEntryIdx].sets[timer.nextSetIdx]?.done) {
        state.update(next => { if (next.active) next.active.cur = timer.nextEntryIdx })
      }
    }
  },
})
const tickTimer = () => {
  const timer = readTimer()
  if (!validTimerContext(timer, timerContext())) { presentTimer(null); syncHeartbeat(); return }
  const previous = useUI.getState().timer || useUI.getState().work
  presentTimer(timer)
  if (timer.phase !== 'running' || !canWriteActiveSession(timerContext().scopeKey)) return
  if (timer.kind === 'timed_set' && workCallback?.timerId !== timer.timerId) { void controller.recover(); return }
  const left = timerRemaining(timer)
  void controller.pulse()
  if (!left) return
  else if (!document.hidden && left <= 3 && previous && previous.left - left === 1 && timerAlertsEnabled(timer.kind === 'timed_set' ? 'timed_set' : 'rest')) beep(useStore.getState().S.sound, 660, .1)
}

const validManualSet = (manualSet, active) => {
  if (!manualSet || !active?.start || manualSet.sessionId !== `${active.id}:${active.start}`) return false
  if (!Number.isInteger(manualSet.entryIdx) || manualSet.entryIdx < 0 || !Number.isInteger(manualSet.setIdx) || manualSet.setIdx < 0) return false
  const entry = active.entries?.[manualSet.entryIdx]
  const row = entry?.sets?.[manualSet.setIdx]
  return !!row && !row.done && entry.id === manualSet.exerciseId
}

// Active duration is deliberately accumulated at phase boundaries. A wall-clock
// start/end difference would include time spent away from the next Play button.
const addActiveDuration = ms => {
  const elapsed = Math.max(0, Math.round(Number(ms) || 0))
  if (!elapsed) return
  useStore.getState().update(state => {
    if (!state.active) return
    state.active.durationMs = Math.max(0, Number(state.active.durationMs) || 0) + elapsed
  }, true)
}

export const useUI = create((set, get) => ({
  sheets: [],          // { id, render:(close)=>JSX, kind:'sheet'|'center', locked }
  toastMsg: '',
  toastTone: 'neutral',
  sessionReadOnly: true,
  timer: null,         // rest countdown between sets — { left, total, endsAt }
  work: null,          // work countdown DURING a timed set (issue #16) — { left, total, endsAt, label }
  manualSet: null,     // transient execution — { sessionId, entryIdx, setIdx, exerciseId }
  profilePreview: null,
  setProfilePreview(profilePreview) { set({ profilePreview }) },

  openSheet(render, { kind = 'sheet', locked = false, className = '', title = undefined, beforeClose = undefined } = {}) {
    const id = uid()
    set(s => ({ sheets: [...s.sheets, { id, render, kind, locked, className, title, beforeClose }] }))
    const close = () => get().requestCloseSheet(id, 'complete')
    return { id, close, lock: v => set(s => ({ sheets: s.sheets.map(x => x.id === id ? { ...x, locked: v } : x) })) }
  },
  requestCloseSheet(id, reason = 'button') {
    if (closingSheets.has(id)) return closingSheets.get(id)
    const sheet = get().sheets.find(item => item.id === id)
    if (!sheet) return Promise.resolve(true)
    if (sheet.locked && !['complete', 'programmatic'].includes(reason)) return Promise.resolve(false)
    const remove = () => { set(s => ({ sheets: s.sheets.filter(item => item.id !== id) })); return true }
    if (!sheet.beforeClose) return Promise.resolve(remove())
    const pending = Promise.resolve().then(() => sheet.beforeClose({ reason })).then(approved => approved === false ? false : remove(), () => false)
      .finally(() => closingSheets.delete(id))
    closingSheets.set(id, pending)
    return pending
  },
  closeSheet(id) { return get().requestCloseSheet(id, 'programmatic') },
  async closeAll() {
    for (const sheet of [...get().sheets].reverse()) if (!await get().requestCloseSheet(sheet.id, 'closeAll')) return false
    return true
  },
  clearSheetsForScope() { closingSheets.clear(); set({ sheets: [], profilePreview: null }) },

  toast(msg, { tone = 'neutral' } = {}) {
    set({ toastMsg: msg, toastTone: ['neutral', 'success', 'error', 'warning', 'offline'].includes(tone) ? tone : 'neutral' })
    clearTimeout(toastTm)
    toastTm = setTimeout(() => set({ toastMsg: '' }), 2200)
  },

  startManualSet(sessionId, entryIdx, setIdx) {
    if (!canWriteActiveSession(timerContext().scopeKey)) return false
    const active = useStore.getState().S.active
    if (!active?.start || sessionId !== `${active.id}:${active.start}`) return false
    if (!Number.isInteger(entryIdx) || entryIdx < 0 || !Number.isInteger(setIdx) || setIdx < 0) return false
    const entry = active.entries?.[entryIdx]
    const row = entry?.sets?.[setIdx]
    if (!row || row.done) return false
    const { timer, work, manualSet } = get()
    if (timer || work?.phase === 'work' || work?.phase === 'rest' || work?.phase === 'confirmation' || validManualSet(manualSet, active)) return false
    if (work?.phase === 'done') { get().stopWork(); set({ work: null }) }
    set({ manualSet: { sessionId, entryIdx, setIdx, exerciseId: entry.id, startedAt: Date.now() } })
    return true
  },
  stopManualSet(completed = false) {
    const manualSet = get().manualSet
    if (completed && manualSet?.startedAt) addActiveDuration(Date.now() - manualSet.startedAt)
    set({ manualSet: null })
  },

  startRest(sec, onDone) {
    get().stopManualSet()
    const work = get().work
    if (!(sec > 0)) {
      const owner = timerContext()
      return controller.cancel().then(() => {
        const current = timerContext()
        if (onDone && current.scopeKey === owner.scopeKey && current.active?.id === owner.active?.id && current.active?.start === owner.active?.start) onDone()
      })
    }
    const next = nextTimerSet(useStore.getState().S.active)
    const descriptor = { ...(work ? { entryIdx: work.entryIdx, setIdx: work.setIdx, isLastSet: work.isLastSet, label: work.label } : {}),
      ...(next ? { nextEntryIdx: next.entryIdx, nextSetIdx: next.setIndex, nextExerciseId: next.entry.id } : {}) }
    phaseCallback = null
    return controller.start(work ? 'work_rest' : 'rest', sec, descriptor).then(record => { if (record && onDone) phaseCallback = { timerId: record.timerId, run: onDone } })
  },
  addRest(seconds, expected = token()) { void controller.adjust(seconds, expected) },
  stopRest(triggerCb = true, expected = token()) {
    const record = readTimer()
    if (!record || record.kind === 'timed_set') return
    if (!triggerCb) return controller.cancel(expected)
    return controller.finish('skip', expected)
  },
  startWork(seconds, label, onDone, opts = {}) {
    get().stopManualSet()
    phaseCallback = null; workCallback = null
    const { entryIdx, setIdx, isLastSet } = opts
    return controller.start('timed_set', Math.max(1, Math.round(seconds) || 1), { entryIdx, setIdx, isLastSet, label }).then(record => {
      if (record) workCallback = { timerId: record.timerId, run: onDone }
    })
  },
  bindWorkCompletion(timerId, run) { workCallback = { timerId, run }; return () => { if (workCallback?.run === run) workCallback = null } },
  confirmRecoveredWork(seconds) { if (workCallback?.timerId === readTimer()?.timerId) void controller.confirm(Number(seconds), token()) },
  finishWorkEarly() {
    const work = readTimer()
    if (work?.kind === 'timed_set' && work.phase === 'running') void controller.confirm(Math.max(1, Math.round((Date.now() - work.startedAt) / 1000)), token())
  },
  skipWorkRest(expected = token()) { void controller.finish('skip', expected) },
  stopWork(expected) { return controller.cancel(expected?.timerId ? expected : token()) },
  settleTimer() { workCallback = null; phaseCallback = null; get().stopManualSet(); return controller.cancel(token()) },
  clearTimerSurfaces(discard = false) {
    completionCallback = null
    if (discard && connectedScope && canWriteActiveSession(connectedScope)) {
      try {
        const saved = JSON.parse(localStorage.getItem(connectedScope) || 'null')
        const state = connectedScope === 'gym_state_v1' ? saved : saved?.state
        if (state?.deviceTimer?.scopeKey === connectedScope && state.deviceTimer.deviceId === deviceId()) {
          state.deviceTimer = { ...state.deviceTimer, phase: 'cancelled', revision: state.deviceTimer.revision + 1 }
          localStorage.setItem(connectedScope, JSON.stringify(saved))
        }
      } catch { /* Existing persistence error feedback remains available in the store. */ }
    }
    phaseCallback = null; workCallback = null
    useUI.setState({ timer: null, work: null, manualSet: null })
    if (!get().sessionReadOnly) { void cancelNativeTimer('rest'); void cancelNativeTimer('timed_set'); void endTimerSurface(); void closeWebAlerts() }
  },
  connectTimers() {
    const scope = timerContext().scopeKey
    if (connectedScope && connectedScope !== scope) get().clearTimerSurfaces(true)
    connectedScope = scope
    let nativeLink = null, nativeNotificationTap = null, disposed = false
    observedSession = `${useStore.getState().S.active?.id}:${useStore.getState().S.active?.start}`
    const recover = () => void controller.recover().then(timer => { if (disposed || timerContext().scopeKey !== scope) return; presentTimer(timer); if (timer?.phase === 'running' && validTimerContext(timer, timerContext())) { scheduleLocalTimer(timer.kind === 'timed_set' ? 'timed_set' : 'rest', timer.endsAt, false); void syncTimerSurface(timer, useStore.getState().S) } else { void cancelNativeTimer('rest'); void cancelNativeTimer('timed_set'); void endTimerSurface() } })
    const writer = connectActiveSessionWriter({ scope, locks: navigator.locks, native: MOBILE, prepare: () => useStore.getState().reconcileLocalCache(), changed: owner => { if (!disposed) { set({ sessionReadOnly: !owner }); if (owner) { recover() } else presentTimer(readTimer()) } } })
    const focused = () => writer.acquire()
    window.addEventListener('focus', focused)
    syncHeartbeat()
    const changed = () => tickTimer()
    const storage = event => {
      if (event.key !== scope) return
      const disk = readDisk()
      if (!disk) return
      if (!canWriteActiveSession(scope)) useStore.getState().reconcileLocalCache()
      tickTimer()
    }
    document.addEventListener('visibilitychange', changed)
    window.addEventListener('storage', storage)
    if (MOBILE) void import('@capacitor/app').then(async ({ App }) => {
      const open = event => { if (event.url === 'fitproplayer://workout') nav(useStore.getState().S.active ? '/workout' : '/home') }
      const listener = await App.addListener('appUrlOpen', open)
      if (disposed) await listener.remove(); else nativeLink = listener
      const launch = await App.getLaunchUrl(); if (!disposed && launch) open(launch)
    }).catch(() => {})
    if (MOBILE) void import('@capacitor/local-notifications').then(async ({ LocalNotifications }) => {
      const listener = await LocalNotifications.addListener('localNotificationActionPerformed', event => {
        const extra = event.notification?.extra, current = readTimer()
        if (!['rest', 'timed_set'].includes(extra?.kind)) return
        if (validTimerContext(current, timerContext()) && current.timerId === extra.timerId && current.sessionId === extra.sessionId) nav('/workout')
        else nav('/home')
      })
      if (disposed) await listener.remove(); else nativeNotificationTap = listener
    }).catch(() => {})
    const unsubscribe = useStore.subscribe((state, previous) => {
      if (committing || state.S === previous.S) return
      const session = `${state.S.active?.id}:${state.S.active?.start}`
      if (timerContext().scopeKey !== scope || observedSession !== session) {
        observedSession = session; phaseCallback = null; workCallback = null
        get().clearTimerSurfaces()
      }
      const record = state.S.deviceTimer
      if (canWriteActiveSession(scope) && timerContext().scopeKey === scope && record && !validTimerContext(record, timerContext())) {
        get().clearTimerSurfaces()
        committing = true
        useStore.getState().replaceState({ ...useStore.getState().S, deviceTimer: null }, false)
        committing = false
      }
      syncHeartbeat()
      if (canWriteActiveSession(scope) && (state.S.notifications !== previous.S.notifications || state.S.sound !== previous.S.sound)) {
        const timer = readTimer()
        if (validTimerContext(timer, timerContext()) && timer.phase === 'running') { scheduleLocalTimer(timer.kind === 'timed_set' ? 'timed_set' : 'rest', timer.endsAt, false); void syncTimerSurface(timer, state.S) }
      }
    })
    return () => { disposed = true; writer.dispose(); window.removeEventListener('focus', focused); void nativeLink?.remove(); void nativeNotificationTap?.remove(); clearInterval(heartbeat); heartbeat = null; unsubscribe(); document.removeEventListener('visibilitychange', changed); window.removeEventListener('storage', storage) }
  },
}))
