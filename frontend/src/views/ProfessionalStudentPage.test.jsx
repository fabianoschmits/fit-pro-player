// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter,Routes,Route} from 'react-router-dom'
import {beforeEach,afterEach,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({repo:{relationshipCycles:vi.fn(),historicalClientDetail:vi.fn(),clientDetail:vi.fn(),studentPlanDraft:vi.fn(),executionPage:vi.fn(),studentNotes:vi.fn(),addStudentNote:vi.fn(),version:vi.fn(),revokeAssignment:vi.fn(),revokeRelationship:vi.fn()}}))
vi.mock('../auth/AuthProvider.jsx',()=>({useAuth:()=>({user:{id:'pro'}})}))
vi.mock('../lib/professional-workflow.js',()=>({createProfessionalWorkflowRepository:()=>mocks.repo}))
vi.mock('../components/AccountPhone.jsx',()=>({default:()=>null}))
vi.mock('../lib/use-professional-insights.js',()=>({useProfessionalInsights:()=>({data:{items:[],total:0,hasMore:false},alerts:[],online:true,loading:false})}))
vi.mock('../lib/use-training-cycles.js',()=>({useTrainingCycles:()=>({cycles:[],loading:false,error:false})}))
import ProfessionalStudentPage from './ProfessionalStudentPage.jsx'
import {useUI} from '../store/useUI.js'
let root,container
beforeEach(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;vi.resetAllMocks();mocks.repo.relationshipCycles.mockResolvedValue([{id:'relation',status:'active',created_at:'2026-11-01'}]);mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',profile:{goal:'build_muscle',experience:'beginner'},assignments:[],executions:[]});mocks.repo.studentPlanDraft.mockResolvedValue(null);mocks.repo.studentNotes.mockResolvedValue([{id:'note',body:'Privado',createdAt:'2026-12-01'}]);mocks.repo.executionPage.mockResolvedValue({items:[],offset:0,total:0,hasMore:false});container=document.createElement('div');root=createRoot(container)})
afterEach(async()=>{await act(async()=>root.unmount());useUI.setState({sheets:[]})})
const render=entry=>act(async()=>root.render(<MemoryRouter initialEntries={[entry||'/professional/students/s']}><Routes><Route path="/professional/students/:studentId" element={<ProfessionalStudentPage/>}/></Routes></MemoryRouter>))
it('opens the summary with header plan status and recent note, without paged history queries',async()=>{await render();expect(container.querySelector('h1').textContent).toBe('Ana');expect(container.querySelector('.professional-student-overview')).not.toBeNull();expect(container.querySelector('.student-header-status').dataset.planStatus).toBe('none');expect(container.querySelector('.student-header-status').textContent).toContain('Montar plano');expect(container.querySelector('.student-recent-note').textContent).toContain('Privado');expect(container.querySelector('.student-recent-note').textContent).toContain('Visível somente para você');expect(mocks.repo.executionPage).not.toHaveBeenCalled();expect(container.textContent).not.toContain('treinos pessoais ou outro plano')})
it('keeps a plan title readable when its version number was not provided',async()=>{
 mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',profile:{},assignments:[{id:'selected',status:'active',is_selected:true,program_title:'Plano compartilhado'}],executions:[]})
 await render()
 expect(container.querySelector('.student-header-status').textContent).toContain('Plano compartilhado');expect(container.querySelector('.student-header-status').dataset.planStatus).toBe('in-use')
 expect(container.textContent).not.toContain('undefined')
})
it('loads notes only in the private notes section',async()=>{await render('/professional/students/s?section=notes');expect(container.textContent).toContain('Privado');expect(mocks.repo.studentNotes).toHaveBeenCalledWith('s');expect(mocks.repo.executionPage).not.toHaveBeenCalled();expect(container.querySelector('textarea').maxLength).toBe(2000)})
it('uses only authorized historical data for ended relationships',async()=>{mocks.repo.relationshipCycles.mockResolvedValue([{id:'old',status:'revoked',revoked_at:'2026-12-01'}]);mocks.repo.historicalClientDetail.mockResolvedValue({displayName:'Ana',assignments:[],notes:[{id:'n',body:'Preservado',createdAt:'2026-11-01'}]});await render('/professional/students/s?section=notes');expect(mocks.repo.clientDetail).not.toHaveBeenCalled();expect(mocks.repo.studentNotes).not.toHaveBeenCalled();expect(container.querySelector('textarea')).toBeNull();expect(container.textContent).toContain('Preservado')})
it('opens a linked execution outside page one from the authorized detail without scanning pages',async()=>{mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',assignments:[],executions:[{id:'linked',status:'completed',started_at:'2026-12-01T10:00:00Z',completed_at:'2026-12-01T10:20:00Z',payload:{workoutId:'legacy',entries:[{id:'0025',sets:[{done:true,w:20,r:8}]}]}}]});await render('/professional/students/s?section=history&execution=linked');expect(container.querySelector('.professional-execution-card').open).toBe(true);expect(container.querySelector('.professional-session-detail').textContent).toContain('20');expect(mocks.repo.executionPage).toHaveBeenCalledTimes(1)})
it('does not expose measurement notes in the shared personal facts sheet',async()=>{mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',profile:{heightCm:170},assignments:[],executions:[],measurements:[{id:'m',measured_on:'2026-12-01',measurements_cm:{waist:80},note:'Private student note'}]});await render();await act(async()=>container.querySelector('.professional-student-expand').click());const sheet=useUI.getState().sheets.at(-1);await act(async()=>root.render(sheet.render(()=>{})));expect(container.textContent).not.toContain('Private student note');expect(container.textContent).toContain('80')})

// Focused prescription regression checks; no dashboard/history journey rerun.
it('ends only an eligible prescription after confirmation and refreshes its versions',async()=>{
 const assignment={id:'prescription',status:'active',version_id:'v1',program_title:'Plano A',version_number:1}
 mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',assignments:[assignment],executions:[]})
 mocks.repo.version.mockResolvedValue({weekly_plan:{}})
 mocks.repo.revokeAssignment.mockImplementation(async()=>{assignment.status='revoked';return {...assignment}})
 await render('/professional/students/s?section=training&versions=1')
 await act(async()=>{const row=container.querySelector('.professional-historical-plan');row.open=true;row.dispatchEvent(new Event('toggle'))})
 const action=[...container.querySelectorAll('button')].find(button=>button.textContent==='Encerrar prescrição')
 expect(action).toBeDefined();expect(mocks.repo.revokeAssignment).not.toHaveBeenCalled()
 await act(async()=>action.click())
 const confirmation=useUI.getState().sheets.at(-1)
 expect(confirmation).toBeDefined()
 const dialog=confirmation.render(()=>{})
 expect(dialog.props.title).toBe('Encerrar prescrição?')
 expect(dialog.props.message).toBe('O plano deixará de estar disponível para novos treinos. O histórico será preservado.')
 await act(async()=>{expect(await dialog.props.onConfirm()).toBe(true)})
 expect(mocks.repo.revokeAssignment).toHaveBeenCalledExactlyOnceWith('prescription')
 expect(mocks.repo.revokeRelationship).not.toHaveBeenCalled()
})
it.each(['revoked','closed-relationship'])('does not offer prescription revocation for %s',async kind=>{
 const data={displayName:'Ana',assignments:[{id:'old',status:kind==='revoked'?'revoked':'active',version_id:'v1',program_title:'Antigo',version_number:1}],executions:[]}
 if(kind==='closed-relationship'){mocks.repo.relationshipCycles.mockResolvedValue([{id:'old',status:'revoked'}]);mocks.repo.historicalClientDetail.mockResolvedValue(data)}else mocks.repo.clientDetail.mockResolvedValue(data)
 mocks.repo.version.mockResolvedValue({weekly_plan:{}})
 await render('/professional/students/s?section=training&versions=1')
 await act(async()=>{const row=container.querySelector('.professional-historical-plan');row.open=true;row.dispatchEvent(new Event('toggle'))})
 expect([...container.querySelectorAll('button')].some(button=>button.textContent==='Encerrar prescrição')).toBe(false)
 expect(mocks.repo.revokeAssignment).not.toHaveBeenCalled()
})

it('rejects a pending prescription confirmation after relationship authorization changes',async()=>{
 mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',assignments:[{id:'prescription',status:'active',version_id:'v1',program_title:'Plano A',version_number:1}],executions:[]})
 mocks.repo.version.mockResolvedValue({weekly_plan:{}})
 await render('/professional/students/s?section=training&versions=1')
 await act(async()=>{const row=container.querySelector('.professional-historical-plan');row.open=true;row.dispatchEvent(new Event('toggle'))})
 await act(async()=>[...container.querySelectorAll('button')].find(button=>button.textContent==='Encerrar prescrição').click())
 const dialog=useUI.getState().sheets.at(-1).render(()=>{})
 mocks.repo.relationshipCycles.mockResolvedValue([{id:'relation',status:'revoked'}])
 mocks.repo.historicalClientDetail.mockResolvedValue({displayName:'Ana',assignments:[],executions:[]})
 await act(async()=>window.dispatchEvent(new Event('professional-plan-selection-changed')))
 await act(async()=>{expect(await dialog.props.onConfirm()).toBe(false)})
 expect(mocks.repo.revokeAssignment).not.toHaveBeenCalled()
 expect(mocks.repo.revokeRelationship).not.toHaveBeenCalled()
})

it('shows Resumo, Treino, Progresso, Histórico and Notas tabs, with Vínculo and Ciclos only in Mais',async()=>{
 await render()
 const tabs=[...container.querySelectorAll('.student-task-tab')]
 expect(tabs.map(tab=>tab.textContent)).toEqual(['Resumo','Treino','Progresso','Histórico','Notas'])
 for(const section of ['summary','training','evolution','history','notes'])expect(container.querySelector('.student-task-grid a[href*="section='+section+'"]')).not.toBeNull()
 expect(container.querySelector('.student-task-grid a[href*="section=relationship"]')).toBeNull()
 expect(container.querySelector('.student-task-grid a[href$="/periodization"]')).toBeNull()
 expect(container.querySelector('.professional-student-identity .professional-student-facts')).toBeNull()
 expect(container.querySelector('.student-cycle-card').textContent).toContain('Nenhum ciclo ativo para este aluno.')
 const more=[...container.querySelectorAll('button')].find(button=>button.getAttribute('aria-label')==='Mais')
 await act(async()=>more.click())
 const menu=[...document.querySelectorAll('[role="menu"] button')].map(button=>button.textContent)
 expect(menu.some(label=>label.includes('Vínculo'))).toBe(true)
 expect(menu.some(label=>label.includes('Ciclos do aluno'))).toBe(true)
 expect(menu.some(label=>label.includes('Anotações privadas'))).toBe(false)
})
it('makes reviewing and sending the primary action when the draft has unsent changes',async()=>{
 mocks.repo.studentPlanDraft.mockResolvedValue({relationship_id:'relation',title:'Plano revisado',revision:3,sent_revision:2})
 mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',profile:{},assignments:[{id:'selected',status:'active',is_selected:true,relationship_id:'relation',program_id:'p',program_title:'Plano atual',version_number:1}],executions:[]})
 await render()
 const header=container.querySelector('.student-header-status')
 expect(header.dataset.planStatus).toBe('unsent')
 expect(header.textContent).toContain('Alterações não enviadas')
 expect(header.textContent).toContain('Plano revisado')
 const primary=header.querySelector('.management-button-primary')
 expect(primary.textContent).toBe('Revisar e enviar')
 expect(primary.getAttribute('href')).toContain('/plan?view=review')
})
it('does not claim a sent plan is in use in the header',async()=>{
 mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',profile:{},assignments:[{id:'sent',status:'active',is_selected:false,relationship_id:'relation',program_id:'p',program_title:'Plano enviado X',version_number:2,created_at:'2026-12-10'}],executions:[]})
 await render()
 const header=container.querySelector('.student-header-status')
 expect(header.dataset.planStatus).toBe('sent-unconfirmed')
 expect(header.textContent).toContain('Nenhum plano deste profissional em uso confirmado')
 expect(header.querySelector('.management-button-primary').textContent).toBe('Ver plano')
})
it('links the last authorized session directly to its history detail',async()=>{
 mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',assignments:[],executions:[{id:'last-session',status:'completed',started_at:'2026-12-20T10:00:00Z',completed_at:'2026-12-20T10:30:00Z',payload:{workoutName:'Força A',entries:[]}}]})
 await render()
 expect(container.querySelector('.student-latest-activity a').getAttribute('href')).toContain('execution=last-session')
 expect(mocks.repo.executionPage).not.toHaveBeenCalled()
})

it('opens the confirmed prescription first and previews a later delivery independently', async () => {
 const common={status:'active',relationship_id:'relation',program_id:'program',program_title:'Plano'}
 const confirmed={...common,id:'current',version_id:'v1',is_selected:true,created_at:'2026-11-01'}
 const sent={...common,id:'new',version_id:'v2',is_selected:false,created_at:'2026-11-03'}
 mocks.repo.clientDetail.mockResolvedValue({displayName:'Ana',assignments:[sent,confirmed],executions:[]})
 mocks.repo.version.mockImplementation(async id=>({id,workout_titles:{monday:id==='v1'?'Força':'Força revisada'},weekly_plan:{monday:[{exerciseId:'0025',sets:3,reps:10,load:id==='v1'?25:35}]}}))
 await render('/professional/students/s?section=training')
 const preview=container.querySelector('.student-training-preview')
 expect(preview.querySelector('.training-exercise-card').textContent).toContain('25 kg')
 expect(mocks.repo.version).toHaveBeenCalledExactlyOnceWith('v1')
 const [active,update]=preview.querySelectorAll('[role="group"] > button')
 await act(async()=>update.click())
 expect(preview.querySelector('.training-exercise-card').textContent).toContain('35 kg')
 expect(preview.textContent).toContain('Força revisada')
 await act(async()=>active.click())
 expect(preview.querySelector('.training-exercise-card').textContent).toContain('25 kg')
 expect(mocks.repo.revokeAssignment).not.toHaveBeenCalled()
})
