// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import { useStore, DEF } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { connectActiveSessionWriter } from '../lib/active-session-writer.js'
import { storageKeyForScope } from '../lib/local-state-scope.js'
const account='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const mocks=vi.hoisted(()=>({repo:{relationshipCycles:vi.fn(),clientDetail:vi.fn(),studentPlanDraft:vi.fn(),savePlanDraft:vi.fn(),sendPlan:vi.fn(),programPage:vi.fn()}}))
vi.mock('../auth/AuthProvider.jsx',()=>({useAuth:()=>({user:{id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'}})}))
vi.mock('../lib/professional-workflow.js',()=>({createProfessionalWorkflowRepository:()=>mocks.repo}))
import ProfessionalStudentPlan from './ProfessionalStudentPlan.jsx'
let root,host,writer,previousScroll
const workspace={routines:[{id:'r',name:'Treino do aluno',ex:[{id:'0025',sets:3,reps:10,weight:25,rest:90}]}],week:{1:'r'}}
const draft={relationship_id:'relation',title:'Plano A',workspace,revision:7,sent_revision:6}
function Location(){const location=useLocation();return <output data-route>{location.pathname+location.search}</output>}
beforeEach(async()=>{
 globalThis.IS_REACT_ACT_ENVIRONMENT=true;vi.resetAllMocks();await act(async()=>useStore.getState().activateLocalScope(account));useStore.setState({S:structuredClone(DEF)})
 writer=connectActiveSessionWriter({scope:storageKeyForScope(useStore.getState().getActiveLocalScope()),native:true,changed:owner=>useUI.setState({sessionReadOnly:!owner})})
 mocks.repo.relationshipCycles.mockResolvedValue([{id:'relation',status:'active'}]);mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',profile:{},assignments:[]});mocks.repo.studentPlanDraft.mockResolvedValue(draft)
 mocks.repo.savePlanDraft.mockImplementation(async(studentId,title,workspace)=>({...draft,title,workspace,revision:8}));mocks.repo.sendPlan.mockResolvedValue({id:'sent'});mocks.repo.programPage.mockResolvedValue({items:[],hasMore:false})
 previousScroll=HTMLElement.prototype.scrollIntoView;HTMLElement.prototype.scrollIntoView=vi.fn()
 host=document.createElement('div');document.body.append(host);root=createRoot(host)
})
afterEach(async()=>{await act(async()=>root.unmount());host.remove();writer.dispose();HTMLElement.prototype.scrollIntoView=previousScroll;await act(async()=>useStore.getState().activateLocalScope(null))})
const render=(entry='/professional/students/student/plan')=>act(async()=>root.render(<MemoryRouter initialEntries={[entry]}><Location/><Routes><Route path="/professional/students/:studentId/plan" element={<ProfessionalStudentPlan/>}/></Routes></MemoryRouter>))
const button=text=>[...host.querySelectorAll('button')].find(item=>(item.getAttribute('aria-label')||item.textContent)===text)
it('offers clear source cards and starts a local workspace without changing personal training or sending',async()=>{
 mocks.repo.studentPlanDraft.mockResolvedValue(null);await render();const personal=structuredClone(useStore.getState().S)
 expect(host.querySelectorAll('.student-plan-origin')).toHaveLength(2)
 expect(host.querySelector('.student-plan-origin.coach-card--accent').textContent).toContain('Escolher modelo')
 await act(async()=>button('Começar do zero').click())
 expect(host.querySelectorAll('.professional-editable-week .plan-day')).toHaveLength(7)
 expect(host.querySelector('.created-workouts')).not.toBeNull()
 expect(useStore.getState().S).toEqual(personal);expect(mocks.repo.savePlanDraft).not.toHaveBeenCalled();expect(mocks.repo.sendPlan).not.toHaveBeenCalled()
})
it('navigates to the week without hiding workouts and preserves the existing review URL',async()=>{
 await render('/professional/students/student/plan?ref=directory')
 await act(async()=>button('Dias da semana').click())
 expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalled()
 expect(host.querySelector('.created-workouts').hidden).toBe(false)
 expect(host.querySelector('.professional-editable-week').hidden).toBe(false)
 await act(async()=>button('Revisar plano').click())
 expect(host.querySelector('[data-route]').textContent).toContain('ref=directory&view=review')
 expect(host.querySelector('.professional-plan-review')).not.toBeNull()
 expect(mocks.repo.sendPlan).not.toHaveBeenCalled()
 await act(async()=>button('Voltar e editar').click());expect(host.querySelector('.student-plan-canvas')).not.toBeNull()
})
it('saves against the current revision without implicitly sending the plan',async()=>{
 await render();const input=host.querySelector('#student-plan-title')
 await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Plano revisto');input.dispatchEvent(new Event('input',{bubbles:true}))})
 await act(async()=>button('Salvar rascunho').click())
 expect(mocks.repo.savePlanDraft).toHaveBeenCalledWith('student','Plano revisto',expect.objectContaining({week:{1:'r'}}),7)
 expect(mocks.repo.sendPlan).not.toHaveBeenCalled()
})
it('does not show source choices or load private plan data without an active relationship',async()=>{
 mocks.repo.relationshipCycles.mockResolvedValue([{id:'old',status:'revoked'}]);await render()
 expect(host.querySelector('[role=alert]')).not.toBeNull();expect(host.querySelector('.student-plan-origin')).toBeNull()
 expect(mocks.repo.clientDetail).not.toHaveBeenCalled();expect(mocks.repo.studentPlanDraft).not.toHaveBeenCalled()
})

it('keeps both review entry points disabled when the plan name is empty',async()=>{
 await render();const input=host.querySelector('#student-plan-title')
 await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'');input.dispatchEvent(new Event('input',{bubbles:true}))})
 expect(button('Revisar plano').disabled).toBe(true)
 expect(button('Revisar e enviar').disabled).toBe(true)
 expect(mocks.repo.sendPlan).not.toHaveBeenCalled()
})

it('keeps one persistent status bar with save draft and review-and-send actions',async()=>{
 await render()
 const bar=host.querySelector('.student-plan-status-bar')
 expect(bar).not.toBeNull()
 expect(bar.dataset.planStatus).toBe('unsent')
 expect(bar.textContent).toContain('Alterações não enviadas')
 expect(bar.textContent).toContain('Plano A')
 expect([...bar.querySelectorAll('button')].map(item=>item.textContent)).toEqual(['Salvar rascunho','Revisar e enviar'])
 expect(host.querySelectorAll('.student-plan-status-bar')).toHaveLength(1)
 expect(host.textContent).toContain('Aluno: Ana')
})
