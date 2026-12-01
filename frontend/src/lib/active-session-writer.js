import { projectPersistedState } from './persisted-state.js'
// One browser tab owns ALL active-session writes, not just timer commands.
// Follower tabs cannot rewrite the shared cache, including metadata-only writes.
let authority = typeof navigator !== 'undefined' && navigator.locks?.request ? { scope: '*', owner: false } : null
const snapshot = state => JSON.stringify(projectPersistedState(state), (_key, value) => value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value)
export const canWriteActiveSession = scope => !authority || authority.scope === scope && authority.owner
export function guardActiveSessionWrite(previous, next, scope, storage, normalize = value => value) {
  if (!authority) return next
  if (!canWriteActiveSession(scope)) return null
  let disk
  try {
    const raw = JSON.parse(storage.getItem(scope) || 'null')
    disk = scope === 'gym_state_v1' ? raw : raw?.ownerId === scope.slice('fpp_account_cache_v1:'.length) ? raw.state : null
  } catch { return null }
  // The cache is one document: compare every persisted domain before replacing it.
  if (disk && snapshot(previous) !== snapshot(normalize(disk))) return null
  return next
}
export function connectActiveSessionWriter({ scope, locks, native = false, prepare = () => true, changed }) {
  const state = { scope, owner: false }
  authority = state
  let disposed = false, release = null, pending = false
  const abort = new AbortController()
  const acquire = () => {
    if (disposed || pending || release || state.owner) return
    pending = true
    void locks.request(`fpp-active-session-writer:${scope}`, { signal: abort.signal }, async lock => {
      pending = false
      if (disposed || !lock) return
      if (prepare() === false) { changed(false); return }
      state.owner = true
      changed(true)
      await new Promise(resolve => { release = resolve; if (disposed) resolve() })
      state.owner = false
    }).catch(() => { pending = false; if (!disposed) changed(false) })
  }
  if (native || !locks?.request) state.owner = prepare() !== false
  changed(state.owner)
  if (!state.owner && locks?.request) acquire()
  return { acquire, dispose() { disposed = true; state.owner = false; abort.abort(); release?.() } }
}
