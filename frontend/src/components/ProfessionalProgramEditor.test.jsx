// @vitest-environment happy-dom
import  { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import ProfessionalProgramEditor from './ProfessionalProgramEditor.jsx'
import { useStore, DEF } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { RoutineTemplatePicker } from '../views/RoutineEdit.jsx'
vi.mock('./Media.jsx', () => ({ default: () => <div data-animation>Animation</div>, Thumb: () => <span /> }))
vi.mock('../lib/active-session-writer.js', async original => ({ ...await original(), canWriteActiveSession:()=>true, guardActiveSessionWrite:(_previous,next)=>next }))
let root, container
beforeEach(async () => { globalThis.IS_REACT_ACT_ENVIRONMENT=true; await act(async()=>useStore.getState().activateLocalScope(crypto.randomUUID()));useUI.setState({sessionReadOnly:false}); useStore.setState({S:structuredClone(DEF)}); container=document.createElement('div');document.body.append(container);root=createRoot(container) })
afterEach(async()=>{await act(async()=>root.unmount());container.remove();await act(async()=>useStore.getState().activateLocalScope(null));vi.restoreAllMocks()})
const render=async(props={})=>act(async()=>root.render(<MemoryRouter><ProfessionalProgramEditor initialMetadata={{title:'Força'}} initialPlan={{monday:[{exerciseId:'0025',sets:4,reps:8,load:80,rest:90,rir:2,notes:'Controle'}]}} {...props}/></MemoryRouter>))
it('loads the shared sprite-backed suggestions into the professional workspace rather than the personal store', async () => {
 const state = { ...structuredClone(DEF), routines: [{ id: 'pro', name: 'A', ex: [] }, { id: 'old', name: 'Pending template', ex: [{ id: '2330' }] }] }
 const personal = structuredClone(useStore.getState().S)
 const close = vi.fn()
 await act(async () => root.render(<MemoryRouter><RoutineTemplatePicker currentId="pro" state={state} onUpdate={fn => fn(state)} catalogOnly close={close}/></MemoryRouter>))
 expect(container.textContent).not.toContain('Pending template')
 await act(async () => container.querySelector('.routine-template-option').click())
 expect(state.routines[0].ex.length).toBeGreaterThan(0)
 expect(state.routines[0].ex.every(entry => entry.weight === 0)).toBe(true)
 expect(useStore.getState().S).toEqual(personal)
 expect(close).toHaveBeenCalled()
})
it('uses the shared routine editor with collapsed exercise animation and professional options',async()=>{
 await render();await act(async()=>container.querySelector('.plan-routine-list button').click())
 expect(container.querySelector('.routine-builder')).not.toBeNull()
 expect(container.querySelector('[data-animation]')).toBeNull()
 await act(async()=>container.querySelector('.training-exercise-card button').click())
 expect(container.querySelector('[data-animation]')).not.toBeNull()
 expect(container.textContent).toContain('RIR: 2');expect(container.textContent).toContain('Controle')
 expect(container.querySelector('.professional-exercise-advanced')).not.toBeNull()
 await act(async()=>container.querySelector('.training-exercise-card button').click())
 expect(container.querySelector('[data-animation]')).toBeNull()
})
it('publishes a template using its unchanged immutable prescription',async()=>{
 const publish=vi.fn().mockResolvedValue('template'),done=vi.fn();await render({onPublish:publish,onPublished:done})
 await act(async()=>[...container.querySelectorAll('button')].find(x=>x.textContent==='Publicar modelo').click())
 expect(publish).toHaveBeenCalledWith(expect.objectContaining({monday:[expect.objectContaining({sets:4,reps:8,load:80,rir:2,notes:'Controle'})]}),expect.objectContaining({title:'Força'}),expect.any(Object),expect.objectContaining({title:'Força'}))
 expect(done).toHaveBeenCalledWith('template')
})
it('retains the draft on a failed save',async()=>{
 await render({onPublish:vi.fn().mockRejectedValue(new Error('offline'))})
 await act(async()=>[...container.querySelectorAll('button')].find(x=>x.textContent==='Publicar modelo').click())
 expect(container.querySelector('[role="alert"]').textContent).toContain('Verifique sua conexão')
 expect(container.querySelector('.plan-routine-list button')).not.toBeNull()
})

it('recovers an account-cached model draft on a fresh editor mount',async()=>{
 window.confirm=vi.fn(()=>true)
 const workspace={routines:[{id:'cached',name:'Recovered routine',ex:[{id:'0025',sets:3,reps:8}]}],week:{0:'cached'}}
 useStore.setState({S:{...structuredClone(DEF),professionalProgramDrafts:{'model:recovery':{title:'Recovered model',description:'Recovered description',workspace}}}})
 await render({draftKey:'model:recovery'})
 expect(container.querySelector('#model-editor-title').value).toBe('Recovered model')
 expect(container.textContent).toContain('Recovered routine')
 await act(async()=>[...container.querySelectorAll('button')].find(x=>x.textContent==='Descartar').click())
 expect(useStore.getState().S.professionalProgramDrafts['model:recovery']).toBeUndefined()
})

it('keeps a recovered draft after a failed publish and clears it only after confirmed publication',async()=>{
 const workspace={routines:[{id:'cached-save',name:'Saved draft',ex:[{id:'0025',sets:3,reps:8}]}],week:{0:'cached-save'}}
 useStore.setState({S:{...structuredClone(DEF),professionalProgramDrafts:{'model:save':{title:'Draft model',workspace}}}})
 const publish=vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce('confirmed')
 await render({draftKey:'model:save',onPublish:publish})
 const save=()=>[...container.querySelectorAll('button')].find(x=>x.textContent==='Publicar modelo'||x.textContent.includes('Tentar novamente')).click()
 await act(async()=>save())
 expect(useStore.getState().S.professionalProgramDrafts['model:save']).toBeDefined()
 await act(async()=>save())
 expect(useStore.getState().S.professionalProgramDrafts['model:save']).toBeUndefined()
})
