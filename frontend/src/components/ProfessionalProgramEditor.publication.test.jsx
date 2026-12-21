// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter} from 'react-router-dom'
import {beforeEach,afterEach,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({memory:null}))
vi.mock('./useFormDraft.js',()=>({useFormDraft:()=>mocks.memory}))
vi.mock('./training/TrainingPlanWorkspace.jsx',()=>({default:()=>null}))
vi.mock('../views/RoutineEdit.jsx',()=>({RoutineEditor:()=>null}))
vi.mock('./DraftRecovery.jsx',()=>({default:()=>null}))
import ProfessionalProgramEditor from './ProfessionalProgramEditor.jsx'
let root,container
beforeEach(()=>{
 globalThis.IS_REACT_ACT_ENVIRONMENT=true
 mocks.memory={draft:{workspace:{routines:[{id:'r',name:'A',ex:[{id:'0025',sets:3,reps:8,weight:0}]}],week:{1:'r'}},metadata:{title:'Draft'}},dirty:true,setDraft:vi.fn(),clearDraft:vi.fn(),confirmDiscard:vi.fn()}
 container=document.createElement('div');root=createRoot(container)
})
afterEach(async()=>{await act(async()=>root.unmount())})
const render=async props=>act(async()=>root.render(<MemoryRouter><ProfessionalProgramEditor {...props}/></MemoryRouter>))
const button=text=>[...container.querySelectorAll('button')].find(item=>item.textContent===text)
it('publication completion waits for durable draft removal before navigation',async()=>{
 let resolve;mocks.memory.clearDraft.mockReturnValueOnce(new Promise(done=>resolve=done))
 const published=vi.fn(),publish=vi.fn().mockResolvedValue('p')
 await render({onPublish:publish,onPublished:published})
 await act(async()=>button('Publicar modelo').click())
 expect(publish).toHaveBeenCalledTimes(1)
 expect(published).not.toHaveBeenCalled()
 expect(container.querySelector('fieldset').disabled).toBe(true)
 await act(async()=>resolve(true))
 expect(published).toHaveBeenCalledWith('p')
})
it('publication completion retains the editor when durable draft removal fails',async()=>{
 mocks.memory.clearDraft.mockResolvedValue(false)
 const published=vi.fn()
 await render({onPublish:vi.fn().mockResolvedValue('p'),onPublished:published})
 await act(async()=>button('Publicar modelo').click())
 expect(published).not.toHaveBeenCalled()
 expect(container.querySelector('fieldset').disabled).toBe(false)
})
it('publication completion waits for confirmed durable discard before cancel navigation',async()=>{
 let resolve;mocks.memory.confirmDiscard.mockReturnValueOnce(new Promise(done=>resolve=done))
 const cancel=vi.fn()
 await render({onCancel:cancel})
 await act(async()=>button('Cancelar').click())
 expect(cancel).not.toHaveBeenCalled()
 await act(async()=>resolve(false))
 expect(cancel).not.toHaveBeenCalled()
 mocks.memory.confirmDiscard.mockResolvedValueOnce(true)
 await act(async()=>button('Cancelar').click())
 expect(cancel).toHaveBeenCalledTimes(1)
})
