import { getNativeTimerNotificationStatus } from './native-timer-notifications.js'
import { setLabel } from './history.js'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { t } from './i18n-core.js'
import { normalizeNotificationPreferences } from './notification-preferences.js'
import { exOr, exerciseName } from './exercises.js'

const plugin = registerPlugin('LiveTimer')
const unavailable = { native: false, liveActivity: false, ongoingNotification: false, notificationPermission: 'unavailable', exactAlarmPermission: 'unavailable' }
let operations = Promise.resolve(), generation = 0
const enqueue = operation => { const result = operations.then(operation, operation); operations = result.catch(() => {}); return result }
export async function getLiveTimerCapabilities() {
  if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('LiveTimer')) return unavailable
  try { const [capabilities, alerts] = await Promise.all([plugin.getCapabilities(), getNativeTimerNotificationStatus()]); return { ...capabilities, notificationPermission: alerts.permission, exactAlarmPermission: alerts.exactPermission } } catch { return unavailable }
}
export function nextTimerSet(active) {
  const entries = active?.entries || []
  const current = Math.max(0, Math.min(active?.cur || 0, entries.length - 1))
  for (let offset = 0; offset < entries.length; offset++) {
    const entryIdx = (current + offset) % entries.length, entry = entries[entryIdx]
    const setIndex = entry.sets.findIndex(set => !set.done)
    if (setIndex >= 0) return { entry, entryIdx, setIndex }
  }
  return null
}
export function syncTimerSurface(timer, state) {
  const revision = ++generation
  return enqueue(async () => {
    const capabilities = await getLiveTimerCapabilities()
    if (revision !== generation || !capabilities.native) return
    const preferences = normalizeNotificationPreferences(state.notifications)
    if (!preferences.lockTimer || timer.phase !== 'running') { await plugin.end(); return }
    const next = timer.kind === 'timed_set' ? { entry: state.active?.entries?.[timer.entryIdx], setIndex: timer.setIdx } : nextTimerSet(state.active)
    const showDetails = preferences.timerDetails && next?.entry
    // No scope key, account identifier, credentials, notes or full prescription crosses the bridge.
    await plugin.update({ timerId: timer.timerId, sessionId: String(timer.sessionId), revision: timer.revision,
      phase: timer.kind, startedAt: timer.startedAt, endsAt: timer.endsAt,
      title: 'FPP', phaseLabel: t(timer.kind === 'timed_set' ? 'Hold it!' : 'Rest'),
      exerciseName: showDetails ? exerciseName(exOr(next.entry.id)) : t('Workout in progress'),
      nextSet: showDetails ? `${t('Next set: {0}/{1}', next.setIndex + 1, next.entry.sets.length)} · ${setLabel(next.entry.id, next.entry.sets[next.setIndex], next.entry.target, state.displayUnit)}` : '',
    })
  }).catch(() => {}) // Native failure must never interrupt the workout.
}
export function endTimerSurface() {
  ++generation
  return enqueue(async () => { if ((await getLiveTimerCapabilities()).native) await plugin.end() }).catch(() => {})
}
