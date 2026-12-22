// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import ProfessionalProgramSourcePicker from './ProfessionalProgramSourcePicker.jsx'
let root, host
beforeEach(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;host=document.createElement('div');document.body.append(host);root=createRoot(host)})
afterEach(async()=>{await act(async()=>root.unmount());host.remove()})
const render=props=>act(async()=>root.render(<ProfessionalProgramSourcePicker onCancel={vi.fn()} onChoose={vi.fn()} {...props}/>))
it('does not describe student selection as copying a template',async()=>{
 await render({mode:'students',repo:{studentPage:vi.fn().mockResolvedValue({items:[{studentUserId:'s',displayName:'Ana Oliveira'}],hasMore:false})}})
 expect(host.textContent).not.toContain('Uma cópia será usada. O original será preservado.')
 expect(host.querySelector('.fpp-choice-row').textContent).toContain('Ana Oliveira')
})
it('shows a recoverable empty search and clears the filter before loading its source list',async()=>{
 let resolve
 const repo={programPage:vi.fn().mockResolvedValueOnce({items:[],hasMore:false}).mockImplementationOnce(()=>new Promise(done=>{resolve=done}))}
 await render({repo})
 const input=host.querySelector('input')
 await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'missing');input.dispatchEvent(new Event('input',{bubbles:true}))})
 await act(async()=>resolve({items:[],hasMore:false}))
 expect(host.textContent).toContain('Sem resultados')
 const clear=[...host.querySelectorAll('button')].find(b=>b.textContent==='Limpar filtros')
 expect(clear).toBeDefined()
 repo.programPage.mockResolvedValueOnce({items:[{id:'model',title:'Força'}],hasMore:false})
 await act(async()=>clear.click())
 expect(input.value).toBe('')
 expect(repo.programPage).toHaveBeenLastCalledWith({search:'',archived:false,offset:0,limit:20})
 expect(host.querySelector('.fpp-choice-row').textContent).toContain('Força')
})
