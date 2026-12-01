import { projectPersistedState } from './persisted-state.js'
// One browser tab owns ALL active-session writes, not just timer commands.
// Follower tabs cannot rewrite the shared cache, including metadata-only writes.
let authority = typeof navigator !== 'undefined' && navigator.locks?.request ? { scope: '*', owner: false } : null
const session = state => JSON.stringify(projectPersistedState({ active: state?.active ?? null, deviceTimer: state?.deviceTimer ?? null }), (_key, value) => value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value)
export const canWriteActiveSession = scope => !authority || authority.scope === scope && authority.owner
export function guardActiveSessionWrite(previous, next, scope, storage) {
  if (!authority) return next
  if (!canWriteActiveSession(scope)) return null
  let disk
  try {
    const raw = JSON.parse(storage.getItem(scope) || 'null')
    disk = scope === 'gym_state_v1' ? raw : raw?.ownerId === scope.slice('fpp_account_cache_v1:'.length) ? raw.state : null
  } catch { return null }
  const changed = session(previous) !== session(next)
  if (changed && disk && session(previous) !== session(disk)) return null
  return !changed && disk ? { ...next, active: disk.active, deviceTimer: disk.deviceTimer } : next
}
export function connectActiveSessionWriter({ scope, locks, native = false, changed }) {
  const state = { scope, owner: native || !locks?.request }
  authority = state
  let disposed = false, release = null, pending = false
  const abort = new AbortController()
  const acquire = () => {
    if (disposed || pending || release || state.owner) return
    pending = true
    void locks.request(`fpp-active-session-writer:${scope}`, { signal: abort.signal }, async lock => {
      pending = false
      if (disposed || !lock) return
      state.owner = true
      changed(true)
      await new Promise(resolve => { release = resolve; if (disposed) resolve() })
      state.owner = false
    }).catch(() => { pending = false; if (!disposed) changed(false) })
  }
  changed(state.owner)
  if (!state.owner) acquire()
  return { acquire, dispose() { disposed = true; state.owner = false; abort.abort(); release?.() } }
}
