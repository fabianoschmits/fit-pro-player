// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useFormDraft } from './useFormDraft.js'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { canReloadForUpdate } from '../lib/reload-safety.js'

let root, host, form
function Form() { form = useFormDraft({draftKey:'refinement-test',initialValue:{title:''}}); return <input value={form.draft.title} readOnly /> }
beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT=true; host=document.createElement('div'); document.body.append(host); root=createRoot(host) })
afterEach(async () => { act(()=>root.unmount()); host.remove(); useUI.getState().clearSheetsForScope(); await act(async()=>{ await useStore.getState().activateLocalScope(null) }) })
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

function ModelForm(){form=useFormDraft({draftKey:'model:scoped-reload',persistModel:true,initialValue:{workspace:{routines:[],week:{}},metadata:{title:'Original',description:''}}});return null}
it('persists model edits through account cache reload while isolating other accounts',async()=>{
 const owner='cccccccc-cccc-4ccc-8ccc-cccccccccccc',other='dddddddd-dddd-4ddd-8ddd-dddddddddddd'
 await act(async()=>useStore.getState().activateLocalScope(owner))
 act(()=>root.render(<ModelForm/>))
 act(()=>form.setDraft({workspace:{routines:[{id:'routine',name:'Private',ex:[]}],week:{0:'routine'}},metadata:{title:'Cached model',description:'Cached description'}}))
 expect(useStore.getState().S.professionalProgramDrafts['model:scoped-reload'].description).toBe('Cached description')
 await act(async()=>useStore.getState().activateLocalScope(other))
 expect(form.draft.metadata.title).toBe('Original')
 await act(async()=>useStore.getState().activateLocalScope(owner))
 expect(form.draft.metadata.title).toBe('Cached model')
 expect(form.draft.metadata.description).toBe('Cached description')
 expect(form.recovered).toBe(true)
 act(()=>form.discardDraft())
})
