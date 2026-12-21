// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter,Routes,Route} from 'react-router-dom'
import {beforeEach,afterEach,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({repo:{programPage:vi.fn(),program:vi.fn(),versions:vi.fn(),deleteProgram:vi.fn(),updateProgram:vi.fn()},pendingConfirm:null}))
vi.mock('../sheets.jsx',()=>({confirmSheet:opts=>{mocks.pendingConfirm=opts}}))
vi.mock('../components/ProfessionalProgramEditor.jsx',()=>({default:()=>null}))
vi.mock('../lib/professional-workflow.js',()=>({createProfessionalWorkflowRepository:()=>mocks.repo,programMuscleRoutine:program=>({ex:Object.values(program.weeklyPlan||{}).flat().map(entry=>({id:entry.exerciseId,sets:entry.sets}))})}))
vi.mock('../components/RoutineMuscleThumb.jsx',()=>({default:({routine})=><span data-testid="routine-thumb" data-exercises={routine.ex.length}/>}))
import ProfessionalPrograms from './ProfessionalPrograms.jsx'
let root,container
beforeEach(()=>{vi.useFakeTimers();globalThis.IS_REACT_ACT_ENVIRONMENT=true;mocks.pendingConfirm=null;mocks.repo.programPage.mockResolvedValue({items:[{id:'p',title:'Iniciante',workoutCount:3,weeklyPlan:{monday:[{exerciseId:'0025',sets:3}]}}],hasMore:false});mocks.repo.program.mockResolvedValue({id:'p',title:'Iniciante',description:'',archived:false});mocks.repo.versions.mockResolvedValue([]);mocks.repo.deleteProgram.mockResolvedValue();mocks.repo.updateProgram.mockResolvedValue();container=document.createElement('div');root=createRoot(container)})
afterEach(async()=>{await act(async()=>root.unmount());vi.useRealTimers();vi.clearAllMocks()})
const render=async(path)=>{await act(async()=>root.render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/professional/programs" element={<ProfessionalPrograms/>}/><Route path="/professional/templates" element={<ProfessionalPrograms/>}/><Route path="/professional/templates/:programId" element={<ProfessionalPrograms/>}/></Routes></MemoryRouter>));await act(async()=>vi.advanceTimersByTimeAsync(200))}
const requestDelete=async()=>{
 await act(async()=>container.querySelector('summary').click())
 await act(async()=>container.querySelector('[aria-haspopup="menu"]').click())
 const action=[...document.querySelectorAll('[role="menu"] button')].find(button=>button.textContent.includes('Excluir modelo'))
 expect(action).toBeDefined()
 await act(async()=>action.click())
}
it('preserves the programs alias while loading paginated templates',async()=>{await render('/professional/programs');expect(container.textContent).toContain('Modelos');expect(container.querySelector('a[href="/professional/programs/p"]')).not.toBeNull();expect(mocks.repo.programPage).toHaveBeenCalledWith({search:'',offset:0,archived:false})})
it('does not show a publish/choose-student wizard',async()=>{await render('/professional/templates');expect(container.textContent).not.toContain('Publicar');expect(container.querySelector('select')).toBeNull()})
it('shows a muscle preview for each published template and a neutral icon for empty models',async()=>{
 await render('/professional/templates')
 expect(container.querySelector('[data-testid="routine-thumb"]')?.getAttribute('data-exercises')).toBe('1')
 mocks.repo.programPage.mockResolvedValueOnce({items:[{id:'empty',title:'Rascunho',workoutCount:0,weeklyPlan:{}}],hasMore:false})
 await act(async()=>root.unmount());root=createRoot(container)
 await render('/professional/templates')
 expect(container.querySelector('[data-testid="routine-thumb"]')).toBeNull()
 expect(container.querySelector('.management-template-icon svg')).not.toBeNull()
})
it('confirms deletion and offers archive when history makes deletion unsafe',async()=>{
 await render('/professional/templates/p')
 await requestDelete()
 expect(mocks.pendingConfirm).toMatchObject({title:'Excluir modelo permanentemente?',danger:true})
 mocks.repo.deleteProgram.mockRejectedValueOnce(new Error('professional-program-in-use'))
 await act(async()=>mocks.pendingConfirm.onConfirm())
 expect(container.querySelector('[role="alert"]')?.textContent).toContain('precisa ser arquivado')
 await act(async()=>container.querySelector('[role="alert"] button').click())
 expect(mocks.pendingConfirm).toMatchObject({title:'Arquivar modelo?'})
 await act(async()=>mocks.pendingConfirm.onConfirm())
 expect(mocks.repo.updateProgram).toHaveBeenCalledWith('p',{title:'Iniciante',description:'',archived:true})
})
it('does not offer to archive a model that is already archived',async()=>{
 mocks.repo.program.mockResolvedValueOnce({id:'p',title:'Iniciante',description:'',archived:true})
 await render('/professional/templates/p')
 await requestDelete()
 mocks.repo.deleteProgram.mockRejectedValueOnce(new Error('professional-program-in-use'))
 await act(async()=>mocks.pendingConfirm.onConfirm())
 expect(container.querySelector('[role="alert"]')?.textContent).toContain('já está arquivado')
 expect(container.querySelector('[role="alert"] button')).toBeNull()
})

it('shows loading, an empty collection and an actionable retry after an error',async()=>{
 mocks.repo.programPage.mockRejectedValueOnce(new Error('offline'))
 await render('/professional/templates')
 const retry=container.querySelector('[role="alert"] button')
 expect(retry).not.toBeNull()
 mocks.repo.programPage.mockResolvedValueOnce({items:[],hasMore:false})
 await act(async()=>retry.click())
 expect(container.querySelector('[role="status"]')).not.toBeNull()
 await act(async()=>vi.advanceTimersByTimeAsync(200))
 expect(container.textContent).toContain('Nenhum modelo ainda.')
})

it('program request safety deduplicates repeated results and advances by server page length',async()=>{
 mocks.repo.programPage.mockResolvedValueOnce({items:[{id:'p',title:'First',workoutCount:1}],offset:0,hasMore:true})
 await render('/professional/templates')
 const more=()=>[...container.querySelectorAll('button')].find(button=>button.textContent==='Carregar mais')
 let resolve
 mocks.repo.programPage.mockReturnValueOnce(new Promise(done=>resolve=done))
 await act(async()=>{more().click();more().click()})
 expect(more().disabled).toBe(true)
 await act(async()=>vi.advanceTimersByTimeAsync(200))
 expect(mocks.repo.programPage).toHaveBeenLastCalledWith({search:'',offset:1,archived:false})
 await act(async()=>resolve({items:[{id:'p',title:'First',workoutCount:1},{id:'q',title:'Second',workoutCount:1}],offset:1,hasMore:true}))
 expect(container.querySelectorAll('a[href="/professional/templates/p"]')).toHaveLength(1)
 expect(container.querySelectorAll('.management-record')).toHaveLength(2)
 mocks.repo.programPage.mockResolvedValueOnce({items:[{id:'r',title:'Third',workoutCount:1}],offset:3,hasMore:false})
 await act(async()=>more().click())
 await act(async()=>vi.advanceTimersByTimeAsync(200))
 expect(mocks.repo.programPage).toHaveBeenLastCalledWith({search:'',offset:3,archived:false})
})
it('program request safety never claims a model is missing while its request is loading or failed',async()=>{
 mocks.repo.program.mockRejectedValueOnce(new Error('offline'))
 await render('/professional/templates/missing')
 expect(container.querySelector('[role="alert"]')).not.toBeNull()
 expect(container.textContent).not.toContain('Modelo não encontrado.')
 expect(container.textContent).not.toContain('Nenhum modelo')
})
