// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import ProfessionalPlanReview from './ProfessionalPlanReview.jsx'
let root, host
beforeEach(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;host=document.createElement('div');document.body.append(host);root=createRoot(host)})
afterEach(async()=>{await act(async()=>root.unmount());host.remove()})
const entry={id:'0025',sets:3,reps:10,weight:22.5,rest:90}
const workspace={routines:[{id:'sent',name:'Rotina enviada',ex:[entry]},{id:'private',name:'Rotina só no rascunho',ex:[entry]},{id:'empty',name:'Rotina sem exercícios',ex:[]}],week:{1:'sent',3:'sent',5:'empty'},displayUnit:'kg'}
const render=props=>act(async()=>root.render(<MemoryRouter><ProfessionalPlanReview student={{displayName:'Ana Oliveira'}} title="Plano de força" workspace={workspace} onBack={vi.fn()} onSave={vi.fn()} onSend={vi.fn()} {...props}/></MemoryRouter>))
it('reviews only the prescribed routines and days included in the actual delivery without mutating the draft',async()=>{
 const before=structuredClone(workspace);await render()
 expect(host.textContent).toContain('Rotina enviada')
 expect(host.textContent).not.toContain('Rotina só no rascunho')
 expect(host.textContent).not.toContain('Rotina sem exercícios')
 expect(host.querySelectorAll('.professional-review-routine')).toHaveLength(1)
 expect(host.querySelector('.professional-review-days').textContent).toContain('Segunda')
 expect(host.querySelector('.professional-review-days').textContent).toContain('Quarta')
 expect(host.textContent).toContain('Ana Oliveira')
 expect(workspace).toEqual(before)
})
it('keeps editing and draft saving separate from explicit confirmation of delivery',async()=>{
 const send=vi.fn(),save=vi.fn(),back=vi.fn();await render({onSend:send,onSave:save,onBack:back})
 const buttons=[...host.querySelectorAll('button')]
 await act(async()=>buttons.find(b=>b.textContent==='Salvar rascunho').click())
 expect(save).toHaveBeenCalledTimes(1);expect(send).not.toHaveBeenCalled()
 await act(async()=>buttons.find(b=>b.textContent==='Voltar e editar').click());expect(back).toHaveBeenCalledTimes(1)
 await act(async()=>buttons.find(b=>b.textContent==='Confirmar envio').click());expect(send).toHaveBeenCalledTimes(1)
})
it('prevents confirming an empty delivery while keeping its draft recoverable',async()=>{
 const save=vi.fn();await render({workspace:{routines:[workspace.routines[1]],week:{}},onSave:save})
 expect(host.querySelector('[role="alert"]')?.textContent).toContain('Adicione exercícios elegíveis')
 expect([...host.querySelectorAll('button')].find(b=>b.textContent==='Confirmar envio').disabled).toBe(true)
 await act(async()=>[...host.querySelectorAll('button')].find(b=>b.textContent==='Salvar rascunho').click())
 expect(save).toHaveBeenCalledTimes(1)
})
