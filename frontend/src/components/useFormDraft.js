import { useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import {t} from '../lib/i18n.js'
import { acquireUpdateBlocker } from '../lib/reload-safety.js'
import { canWriteActiveSession } from '../lib/active-session-writer.js'
import { storageKeyForScope } from '../lib/local-state-scope.js'

// Forms stay in memory unless a model explicitly opts into the existing scoped draft cache.
const drafts = new Map(), listeners = new Set()
const emit = () => listeners.forEach(listener => listener())
const warn = event => { if ([...drafts.values()].some(entry => entry.dirty)) { event.preventDefault(); event.returnValue = '' } }
let watching = false
const watch = () => {
  const dirty = [...drafts.values()].some(entry => entry.dirty)
  if (typeof window === 'undefined' || dirty === watching) return
  watching = dirty
  window[dirty ? 'addEventListener' : 'removeEventListener']('beforeunload', warn)
}
useStore.subscribe(() => {
  let changed = false
  for (const [key, entry] of drafts) if (!useStore.getState().isScopeCurrent(entry.token)) {
    entry.release?.(); drafts.delete(key); changed = true
  }
  if (changed) { watch(); emit() }
})
const subscribe = listener => { listeners.add(listener); const off = useStore.subscribe(listener); return () => { listeners.delete(listener); off() } }
const writes = new Map()
const baseMetadataOf = value => value && typeof value.title === 'string' && typeof value.description === 'string' && typeof value.objective === 'string' ? {title:value.title,description:value.description,objective:value.objective} : null
const modelValue = entry => ({ title: entry.draft.metadata.title || '', description: entry.draft.metadata.description || '', objective: entry.draft.metadata.objective || '', baseMetadata: entry.baseMetadata, workspace: entry.draft.workspace, updatedAt: new Date().toISOString() })
const currentEntry = entry => useStore.getState().isScopeCurrent(entry.token) && drafts.get(entry.key)
const writable = entry => !useUI.getState().sessionReadOnly && canWriteActiveSession(storageKeyForScope(entry.token.scope))
function setEntry(entry, patch) {
  if (!currentEntry(entry)) return
  drafts.set(entry.key, { ...drafts.get(entry.key), ...patch }); watch(); emit()
}

function persistDraft(entry, draftKey, mode = 'edit') {
  const request = {}, version = entry.version || 0
  setEntry(entry, { persistenceState: 'saving', persistenceMode: mode, persistenceVersion: version, request })
  const run = async () => {
    if (!currentEntry(entry)) return false
    const removing = mode !== 'edit'
    let removed = false
    try {
      if (!writable(entry)) throw new Error('local-write-unavailable')
      const store = useStore.getState(), before = store.S
      const saved = store.update(state => {
        state.professionalProgramDrafts ||= {}
        if (removing) delete state.professionalProgramDrafts[draftKey]
        else state.professionalProgramDrafts[draftKey] = modelValue(entry)
      })
      if (saved === false) {
        // update sets S even when quota rejects its synchronous cache write.
        // Restore that immediate failed mutation so the writer can safely retry.
        if (currentEntry(entry) && useStore.getState().S !== before) useStore.setState({ S: before })
        throw new Error('local-write-failed')
      }
      removed = removing
      const flushed = await useStore.getState().flushPersistence()
      if (!currentEntry(entry)) return false
      if (flushed === false || useStore.getState().persistence?.state === 'error' || !writable(entry)) throw new Error('local-write-failed')
      const latest = drafts.get(entry.key)
      if (removing) {
        if ((latest.version || 0) !== version) throw new Error('draft-changed')
        const draft = mode === 'discard' ? latest.initial : latest.draft
        latest.release?.()
        setEntry(entry, { draft, baseMetadata: {title:draft.metadata.title || '',description:draft.metadata.description || '',objective:draft.metadata.objective || ''}, initial: mode === 'save' ? draft : latest.initial, dirty: false, release: null })
      }
      if (drafts.get(entry.key)?.request === request) setEntry(entry, { persistenceState: 'saved' })
      return true
    } catch {
      if (!currentEntry(entry)) return false
      if (removed && writable(entry)) {
        // Native flush can fail after the browser cache accepted deletion.
        // Restore the recoverable copy without replacing other state fields.
        const beforeRestore = useStore.getState().S
        const restored = useStore.getState().update(state => {
          state.professionalProgramDrafts ||= {}
          state.professionalProgramDrafts[draftKey] = modelValue(drafts.get(entry.key))
        })
        if (restored === false && currentEntry(entry)) useStore.setState({ S: beforeRestore })
      }
      if (drafts.get(entry.key)?.request === request) setEntry(entry, { persistenceState: 'error' })
      return false
    }
  }
  const previous = writes.get(entry.key)
  const pending = previous ? previous.then(run, run) : run()
  writes.set(entry.key, pending)
  const clear = () => { if (writes.get(entry.key) === pending) writes.delete(entry.key) }
  pending.then(clear, clear)
  return pending
}

export function useFormDraft({ draftKey, initialValue, persistModel = false, legacyDraftKey = null, canRecoverLegacy = null }) {
  const initial = useRef(initialValue); initial.current = initialValue
  const snapshot = useCallback(() => {
    const token = useStore.getState().getScopeToken()
    const key = `${token.scope.kind}:${token.scope.userId || ''}:${token.generation}:${draftKey}`
    if (!drafts.has(key)) {
      if (!persistModel && legacyDraftKey && canRecoverLegacy) {
        const legacyKey = key.slice(0, key.length - draftKey.length) + legacyDraftKey
        const legacy = drafts.get(legacyKey)
        if (legacy && canRecoverLegacy(legacy.draft)) { drafts.set(key, { ...legacy, key, token }); drafts.delete(legacyKey) }
      }
    }
    if (!drafts.has(key)) {
      const saved = persistModel ? useStore.getState().S.professionalProgramDrafts?.[draftKey] : null
      const compatible = saved && Array.isArray(saved.workspace?.routines) && saved.workspace.routines.every(routine=>routine && typeof routine.id === 'string' && Array.isArray(routine.ex)) && saved.workspace?.week && typeof saved.workspace.week === 'object' && !Array.isArray(saved.workspace.week) && typeof saved.title === 'string'
      const draft = compatible ? {workspace:structuredClone(saved.workspace),metadata:{...initial.current.metadata,title:saved.title,description:saved.description || '',objective:saved.objective ?? initial.current.metadata.objective}} : initial.current
      const baseMetadata = persistModel ? compatible ? baseMetadataOf(saved.baseMetadata) : {title:initial.current.metadata.title || '',description:initial.current.metadata.description || '',objective:initial.current.metadata.objective || ''} : null
      drafts.set(key, { key, token, draft, baseMetadata, initial: initial.current, dirty: Boolean(compatible), version: 0, persistenceState: 'saved', release: compatible ? acquireUpdateBlocker() : null })
      watch()
    }
    return drafts.get(key)
  }, [draftKey,persistModel,legacyDraftKey,canRecoverLegacy])
  const entry = useSyncExternalStore(subscribe, snapshot, snapshot)
  const [recovery,setRecovery]=useState(()=>({key:entry.key,pending:entry.dirty}))
  if(recovery.key!==entry.key)setRecovery({key:entry.key,pending:entry.dirty})
  const change = useCallback((value, mode = 'edit') => {
    if (!useStore.getState().isScopeCurrent(entry.token)) return persistModel ? Promise.resolve(false) : false
    const current = drafts.get(entry.key) || entry
    if (persistModel && mode !== 'edit') return persistDraft(current, draftKey, mode)
    const draft = mode === 'discard' ? current.initial : typeof value === 'function' ? value(current.draft) : value
    const baseline = mode === 'save' ? draft : current.initial
    const dirty = JSON.stringify(draft) !== JSON.stringify(baseline)
    const release = dirty ? current.release || acquireUpdateBlocker() : null
    if (!dirty) current.release?.()
    const next = { ...current, draft, initial: baseline, dirty, release, version: (current.version || 0) + 1 }
    drafts.set(entry.key, next)
    watch(); emit()
    return persistModel ? persistDraft(next, draftKey) : true
  }, [entry,draftKey,persistModel])
  const resumeDraft=()=>setRecovery({key:entry.key,pending:false})
  const discardDraft=()=>{
    const result = change(undefined,'discard')
    if (persistModel) return Promise.resolve(result).then(saved => { if (saved) resumeDraft(); return saved })
    resumeDraft(); return true
  }
  const confirmDiscard=()=>{if((drafts.get(entry.key) || entry).dirty&&!window.confirm(t('Discard')+'?'))return persistModel ? Promise.resolve(false) : false;return discardDraft()}
  return { draft: entry.draft, baseMetadata: entry.baseMetadata, dirty: entry.dirty, recovered:recovery.key===entry.key&&recovery.pending, resumeDraft, confirmDiscard, setDraft: value => change(value), clearDraft: () => change(value => value, 'save'), discardDraft,
    persistenceState: entry.persistenceState, persistenceBusy: persistModel && entry.persistenceState === 'saving',
    persistenceError: entry.persistenceState === 'error' ? t('Could not save on this device. Export a backup before closing the app.') : '',
    retryPersistence: () => {
      if (!persistModel) return true
      const latest = drafts.get(entry.key) || entry
      const mode = latest.persistenceVersion === (latest.version || 0) ? latest.persistenceMode || 'edit' : 'edit'
      return persistDraft(latest, draftKey, mode).then(saved => { if (saved && mode === 'discard') resumeDraft(); return saved })
    },
  }

}
