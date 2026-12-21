// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useFormDraft } from './useFormDraft.js'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { canReloadForUpdate } from '../lib/reload-safety.js'
import { connectActiveSessionWriter } from '../lib/active-session-writer.js'
import DraftRecovery from './DraftRecovery.jsx'
import { storageKeyForScope } from '../lib/local-state-scope.js'
import { t } from '../lib/i18n.js'

let root, host, form, scopeWriter
// The app shell normally establishes writer authority and read-only UI together.
const claimScope = () => { scopeWriter?.dispose(); scopeWriter=connectActiveSessionWriter({scope:storageKeyForScope(useStore.getState().getActiveLocalScope()),native:true,changed:owner=>useUI.setState({sessionReadOnly:!owner})}) }
function Form() { form = useFormDraft({draftKey:'refinement-test',initialValue:{title:''}}); return <input value={form.draft.title} readOnly /> }
beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT=true; host=document.createElement('div'); document.body.append(host); root=createRoot(host) })
afterEach(async () => { await act(async()=>root.unmount()); scopeWriter?.dispose(); scopeWriter=null; host.remove(); useUI.getState().clearSheetsForScope(); await act(async()=>{ await useStore.getState().activateLocalScope(null) }) })
it('retains detached drafts and update blockers, then clears private values on scope change', async () => {
  await act(async()=>{ await useStore.getState().activateLocalScope('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') })
  act(()=>root.render(<Form />))
  act(()=>form.setDraft({title:'private'}))
  expect(form.dirty).toBe(true)
  act(()=>root.render(null))
  expect(canReloadForUpdate({})).toBe(false)
  act(()=>root.render(<Form />))
  expect(form.draft.title).toBe('private')
  await act(async()=>{ await useStore.getState().activateLocalScope('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb') })
  expect(form.draft.title).toBe('')
  expect(canReloadForUpdate({})).toBe(true)
  act(()=>form.setDraft({title:'saved'}))
  act(()=>form.clearDraft())
  expect(form.dirty).toBe(false)
  expect(canReloadForUpdate({})).toBe(true)
})
it('deduplicates guarded closing and retains the sheet on veto', async () => {
  let resolve, calls=0
  const handle=useUI.getState().openSheet(()=>null,{beforeClose:()=>{calls++;return new Promise(yes=>{resolve=yes})}})
  const first=useUI.getState().requestCloseSheet(handle.id,'back')
  const duplicate=useUI.getState().requestCloseSheet(handle.id,'escape')
  expect(duplicate).toBe(first)
  await Promise.resolve()
  expect(calls).toBe(1)
  resolve(false)
  expect(await first).toBe(false)
  expect(useUI.getState().sheets).toHaveLength(1)
  const next=useUI.getState().requestCloseSheet(handle.id,'button')
  await Promise.resolve(); resolve(true)
  expect(await next).toBe(true)
  expect(useUI.getState().sheets).toHaveLength(0)
})

it('clears the latest draft when saving in the same event',()=>{
 act(()=>root.render(<Form/>))
 act(()=>{form.setDraft({title:'latest'});form.clearDraft()})
 expect(form.draft.title).toBe('latest');expect(form.dirty).toBe(false)
})

it('offers recovery and releases detached blockers only after confirmed discard',async()=>{
 act(()=>root.render(<Form/>));act(()=>form.setDraft({title:'recoverable'}));act(()=>root.render(null));act(()=>root.render(<Form/>))
 expect(form.recovered).toBe(true);expect(form.draft.title).toBe('recoverable')
 window.confirm=vi.fn(()=>false);act(()=>form.confirmDiscard());expect(form.dirty).toBe(true)
 window.confirm.mockReturnValue(true);act(()=>form.confirmDiscard());expect(form.draft.title).toBe('');expect(form.dirty).toBe(false);expect(form.recovered).toBe(false);expect(canReloadForUpdate({})).toBe(true)
})

function ModelForm({initialTitle='Original'}={}){form=useFormDraft({draftKey:'model:scoped-reload',persistModel:true,initialValue:{workspace:{routines:[],week:{}},metadata:{title:initialTitle,description:''}}});return null}
function RecoverableModelForm(){form=useFormDraft({draftKey:'model:scoped-reload',persistModel:true,initialValue:{workspace:{routines:[],week:{}},metadata:{title:'Original',description:''}}});return <DraftRecovery memory={form}/>}
it('persists model edits through account cache reload while isolating other accounts',async()=>{
 const owner='cccccccc-cccc-4ccc-8ccc-cccccccccccc',other='dddddddd-dddd-4ddd-8ddd-dddddddddddd'
 await act(async()=>useStore.getState().activateLocalScope(owner))
 claimScope()
 act(()=>root.render(<ModelForm/>))
 await act(async()=>{const result=await form.setDraft({workspace:{routines:[{id:'routine',name:'Private',ex:[]}],week:{0:'routine'}},metadata:{title:'Cached model',description:'Cached description'}});expect(result).toBe(true)})
 expect(useStore.getState().S.professionalProgramDrafts['model:scoped-reload'].description).toBe('Cached description')
 await act(async()=>useStore.getState().activateLocalScope(other))
 expect(form.draft.metadata.title).toBe('Original')
 await act(async()=>useStore.getState().activateLocalScope(owner))
 expect(form.draft.metadata.title).toBe('Cached model')
 expect(form.draft.metadata.description).toBe('Cached description')
 expect(form.recovered).toBe(true)
 claimScope(); await act(async()=>{expect(await form.discardDraft()).toBe(true)})
})

describe('durable model draft writes', () => {
 const owner = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'
 const other = 'ffffffff-ffff-4fff-8fff-ffffffffffff'
 const cache = `fpp_account_cache_v1:${owner}`
 const key = 'model:scoped-reload'
 const originalFlush = useStore.getState().flushPersistence
 let writer
 const claim = () => { writer?.dispose(); writer = connectActiveSessionWriter({ scope: cache, native: true, prepare: () => true, changed: () => {} }) }
 const edit = () => form.setDraft({ workspace: { routines: [{ id: 'private', name: 'Private', ex: [] }], week: {} }, metadata: { title: 'Unsaved private model', description: '' } })
 beforeEach(async () => {
  localStorage.clear()
  await act(async () => useStore.getState().activateLocalScope(owner))
  claim(); useUI.setState({ sessionReadOnly: false })
  act(() => root.render(<ModelForm />))
 })
 afterEach(() => { vi.restoreAllMocks(); useStore.setState({ flushPersistence: originalFlush }); writer?.dispose() })
 it('final release persists immutable base metadata through real cache recovery',async()=>{
  await act(async()=>{await edit()})
  const base={title:'Original',description:'',objective:''}
  expect(JSON.parse(localStorage.getItem(cache)).state.professionalProgramDrafts[key].baseMetadata).toEqual(base)
  act(()=>root.render(null))
  await act(async()=>{await useStore.getState().activateLocalScope(other)})
  await act(async()=>{await useStore.getState().activateLocalScope(owner)})
  act(()=>root.render(<ModelForm initialTitle="External rename"/>))
  expect(form.baseMetadata).toEqual(base)
  expect(form.draft.metadata.title).toBe('Unsaved private model')
 })
 it('final release restores a fresh baseline after confirmed legacy draft discard',async()=>{
  act(()=>root.render(null))
  act(()=>useStore.getState().update(state=>{state.professionalProgramDrafts={[key]:{title:'Legacy draft',description:'',workspace:{routines:[],week:{}}}}}))
  await act(async()=>{await useStore.getState().activateLocalScope(other)})
  await act(async()=>{await useStore.getState().activateLocalScope(owner)})
  claim()
  act(()=>root.render(<ModelForm/>))
  expect(form.baseMetadata).toBeNull()
  await act(async()=>{expect(await form.discardDraft()).toBe(true)})
  expect(form.baseMetadata).toEqual({title:'Original',description:'',objective:''})
  expect(JSON.parse(localStorage.getItem(cache)).state.professionalProgramDrafts[key]).toBeUndefined()
 })

 it('retains a quota-failed edit and retries its real scoped cache write', async () => {
  const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('quota') })
  await act(async () => { await edit() })
  expect(form.dirty).toBe(true)
  expect(form.persistenceError).toBeTruthy()
  act(() => root.render(null)); act(() => root.render(<ModelForm />))
  expect(form.draft.metadata.title).toBe('Unsaved private model')
  expect(canReloadForUpdate({})).toBe(false)
  write.mockRestore()
  let saved
  await act(async () => { saved = await form.retryPersistence() })
  expect(saved).toBe(true)
  expect(JSON.parse(localStorage.getItem(cache)).state.professionalProgramDrafts[key].title).toBe('Unsaved private model')
  expect(form.persistenceError).toBe('')
 })

 it('keeps recovery dirty until removal flush succeeds and supports a failed clear retry', async () => {
  await act(async () => { await edit() })
  let release, clearing
  useStore.setState({ flushPersistence: () => new Promise(resolve => { release = resolve }) })
  act(() => { clearing = form.clearDraft() })
  expect(form.dirty).toBe(true)
  expect(canReloadForUpdate({})).toBe(false)
  await act(async () => { release(false); expect(await clearing).toBe(false) })
  expect(form.draft.metadata.title).toBe('Unsaved private model')
  expect(form.dirty).toBe(true)
  expect(form.persistenceError).toBeTruthy()
  expect(JSON.parse(localStorage.getItem(cache)).state.professionalProgramDrafts[key].title).toBe('Unsaved private model')
  useStore.setState({ flushPersistence: originalFlush })
  await act(async () => { expect(await form.retryPersistence()).toBe(true) })
  expect(form.dirty).toBe(false)
  expect(JSON.parse(localStorage.getItem(cache)).state.professionalProgramDrafts[key]).toBeUndefined()
 })

 it('retains a confirmed discard in a follower tab until writer authority returns', async () => {
  await act(async () => { await edit() })
  writer.dispose()
  writer = connectActiveSessionWriter({ scope: cache, locks: { request: () => new Promise(() => {}) }, changed: () => {} })
  useUI.setState({ sessionReadOnly: true })
  window.confirm = vi.fn(() => true)
  await act(async () => { expect(await form.confirmDiscard()).toBe(false) })
  expect(form.dirty).toBe(true)
  expect(form.persistenceError).toBeTruthy()
  expect(JSON.parse(localStorage.getItem(cache)).state.professionalProgramDrafts[key]).toBeTruthy()
  claim(); useUI.setState({ sessionReadOnly: false })
  await act(async () => { expect(await form.retryPersistence()).toBe(true) })
  expect(form.dirty).toBe(false)
  expect(form.draft.metadata.title).toBe('Original')
  expect(JSON.parse(localStorage.getItem(cache)).state.professionalProgramDrafts[key]).toBeUndefined()
 })

 it('does not finish an old account clear or change another account after a delayed flush', async () => {
  await act(async () => { await edit() })
  let release, clearing
  useStore.setState({ flushPersistence: () => new Promise(resolve => { release = resolve }) })
  act(() => { clearing = form.clearDraft() })
  await act(async () => useStore.getState().activateLocalScope(other))
  await act(async () => { release(true); expect(await clearing).toBe(false) })
  expect(form.draft.metadata.title).toBe('Original')
  expect(useStore.getState().S.professionalProgramDrafts[key]).toBeUndefined()
 })

 it('shows the failed write and safely retries the retained draft from its recovery control', async () => {
  act(() => root.render(<RecoverableModelForm />))
  writer.dispose()
  writer = connectActiveSessionWriter({ scope: cache, locks: { request: () => new Promise(() => {}) }, changed: () => {} })
  // Authority is checked even before the UI receives its read-only notification.
  await act(async () => { expect(await edit()).toBe(false) })
  expect(host.querySelector('[role="alert"]').textContent).toContain(t('Could not save on this device. Export a backup before closing the app.'))
  expect(form.dirty).toBe(true)
  expect(useStore.getState().S.professionalProgramDrafts[key]).toBeUndefined()
  claim()
  await act(async () => { [...host.querySelectorAll('button')].find(button => button.textContent === t('Try again')).click() })
  expect(host.querySelector('[role="alert"]')).toBeNull()
  expect(JSON.parse(localStorage.getItem(cache)).state.professionalProgramDrafts[key].title).toBe('Unsaved private model')
  expect(form.dirty).toBe(true)
 })

 it('retains edits made while a durable clear is pending rather than treating them as saved', async () => {
  await act(async () => { await edit() })
  let release, clearing, editing
  useStore.setState({ flushPersistence: () => new Promise(resolve => { release = resolve }) })
  act(() => { clearing = form.clearDraft() })
  act(() => { editing = form.setDraft(current => ({ ...current, metadata: { ...current.metadata, title: 'Newer work' } })) })
  await act(async () => { release(true); expect(await clearing).toBe(false) })
  await act(async () => { release(true); expect(await editing).toBe(true) })
  expect(form.dirty).toBe(true)
  expect(form.draft.metadata.title).toBe('Newer work')
  expect(JSON.parse(localStorage.getItem(cache)).state.professionalProgramDrafts[key].title).toBe('Newer work')
 })
})
