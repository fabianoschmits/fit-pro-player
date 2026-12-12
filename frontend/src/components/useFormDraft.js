import { useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { useStore } from '../store/useStore.js'
import {t} from '../lib/i18n.js'
import { acquireUpdateBlocker } from '../lib/reload-safety.js'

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

export function useFormDraft({ draftKey, initialValue, persistModel = false }) {
  const initial = useRef(initialValue); initial.current = initialValue
  const snapshot = useCallback(() => {
    const token = useStore.getState().getScopeToken()
    const key = `${token.scope.kind}:${token.scope.userId || ''}:${token.generation}:${draftKey}`
    if (!drafts.has(key)) {
      const saved = persistModel ? useStore.getState().S.professionalProgramDrafts?.[draftKey] : null
      const compatible = saved && Array.isArray(saved.workspace?.routines) && saved.workspace.routines.every(routine=>routine && typeof routine.id === 'string' && Array.isArray(routine.ex)) && saved.workspace?.week && typeof saved.workspace.week === 'object' && !Array.isArray(saved.workspace.week) && typeof saved.title === 'string'
      const draft = compatible ? {workspace:structuredClone(saved.workspace),metadata:{...initial.current.metadata,title:saved.title,description:saved.description || ''}} : initial.current
      drafts.set(key, { key, token, draft, initial: initial.current, dirty: Boolean(compatible), release: compatible ? acquireUpdateBlocker() : null })
      watch()
    }
    return drafts.get(key)
  }, [draftKey,persistModel])
  const entry = useSyncExternalStore(subscribe, snapshot, snapshot)
  const [recovery,setRecovery]=useState(()=>({key:entry.key,pending:entry.dirty}))
  if(recovery.key!==entry.key)setRecovery({key:entry.key,pending:entry.dirty})
  const change = useCallback((value, mode = 'edit') => {
    if (!useStore.getState().isScopeCurrent(entry.token)) return
    const current = drafts.get(entry.key) || entry
    const draft = mode === 'discard' ? current.initial : typeof value === 'function' ? value(current.draft) : value
    const baseline = mode === 'save' ? draft : current.initial
    const dirty = JSON.stringify(draft) !== JSON.stringify(baseline)
    const release = dirty ? current.release || acquireUpdateBlocker() : null
    if (!dirty) current.release?.()
    drafts.set(entry.key, { ...current, draft, initial: baseline, dirty, release })
    if (persistModel) useStore.getState().update(state => {
      state.professionalProgramDrafts ||= {}
      if (mode === 'edit') state.professionalProgramDrafts[draftKey] = {title:draft.metadata.title || '',description:draft.metadata.description || '',workspace:draft.workspace,updatedAt:new Date().toISOString()}
      else if (mode === 'save' || mode === 'discard') delete state.professionalProgramDrafts[draftKey]
    })
    watch(); emit()
  }, [entry,draftKey,persistModel])
  const resumeDraft=()=>setRecovery({key:entry.key,pending:false})
  const discardDraft=()=>{change(undefined,'discard');resumeDraft()}
  const confirmDiscard=()=>{if(entry.dirty&&!window.confirm(t('Discard')+'?'))return false;discardDraft();return true}
  return { draft: entry.draft, dirty: entry.dirty, recovered:recovery.key===entry.key&&recovery.pending, resumeDraft, confirmDiscard, setDraft: value => change(value), clearDraft: () => change(value => value, 'save'), discardDraft }

}
