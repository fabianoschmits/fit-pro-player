// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter,Routes,Route,Link,useLocation} from 'react-router-dom'
import {beforeEach,afterEach,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({repo:{studentPage:vi.fn()}}))
vi.mock('../auth/AuthProvider.jsx',()=>({useAuth:()=>({user:{id:'pro'}})}))
vi.mock('../lib/professional-workflow.js',()=>({createProfessionalWorkflowRepository:()=>mocks.repo}))
import ProfessionalStudents from './ProfessionalStudents.jsx'
let root,container
beforeEach(()=>{vi.useFakeTimers();globalThis.IS_REACT_ACT_ENVIRONMENT=true;mocks.repo.studentPage.mockReset().mockResolvedValue({items:[{studentUserId:'s',displayName:'Ana',currentProgram:{title:'ABC'},attentionReasons:[]}],total:1});container=document.createElement('div');root=createRoot(container)})
afterEach(async()=>{await act(async()=>root.unmount());vi.useRealTimers();vi.clearAllMocks()})
const render=async(entry='/professional/students')=>{await act(async()=>root.render(<MemoryRouter initialEntries={[entry]}><ProfessionalStudents/></MemoryRouter>));await act(async()=>vi.advanceTimersByTimeAsync(220))}
it('opens the student from a card and sends filters to the server',async()=>{await render();expect(container.querySelector('a[href="/professional/students/s"]')).not.toBeNull();await act(async()=>[...container.querySelectorAll('button')].find(x=>x.textContent==='Sem plano').click());await act(async()=>vi.advanceTimersByTimeAsync(220));expect(mocks.repo.studentPage).toHaveBeenLastCalledWith({search:'',status:'without_program',offset:0,limit:20})})
it('shows an actionable load error',async()=>{mocks.repo.studentPage.mockRejectedValueOnce(new Error('offline'));await render();expect(container.querySelector('[role="alert"]').textContent).toContain('Tentar novamente')})
it('defaults to active and can inspect inactive students without losing their profile link',async()=>{
 await render()
 expect(mocks.repo.studentPage).toHaveBeenLastCalledWith({search:'',status:'active',offset:0,limit:20})
 mocks.repo.studentPage.mockResolvedValueOnce({items:[{studentUserId:'s',displayName:'Ana',relationshipStatus:'revoked',revokedAt:'2026-11-03',attentionReasons:[]}],total:1})
 await act(async()=>[...container.querySelectorAll('button')].find(x=>x.textContent==='Inativos').click())
 await act(async()=>vi.advanceTimersByTimeAsync(220))
 expect(container.textContent).toContain('Vínculo encerrado')
 expect(container.querySelector('a[href="/professional/students/s"]')).not.toBeNull()
})

it('hides old actionable student results immediately when a filter changes',async()=>{
 await render()
 mocks.repo.studentPage.mockReturnValueOnce(new Promise(()=>{}))
 await act(async()=>[...container.querySelectorAll('button')].find(x=>x.textContent==='Sem plano').click())
 expect(container.querySelector('a[href="/professional/students/s"]')).toBeNull()
})

it('stops obsolete paginated requests when a new filter is selected',async()=>{
 let resolve
 mocks.repo.studentPage.mockReturnValueOnce(new Promise(r=>resolve=r))
 await act(async()=>root.render(<MemoryRouter initialEntries={['/professional/students?offset=20']}><ProfessionalStudents/></MemoryRouter>))
 await act(async()=>vi.advanceTimersByTimeAsync(220))
 await act(async()=>[...container.querySelectorAll('button')].find(x=>x.textContent==='Sem plano').click())
 await act(async()=>resolve({items:[{studentUserId:'old',displayName:'Old',attentionReasons:[]}],hasMore:true,total:40}))
 expect(mocks.repo.studentPage).not.toHaveBeenCalledWith(expect.objectContaining({status:'active',offset:20}))
 await act(async()=>vi.advanceTimersByTimeAsync(220))
 expect(container.textContent).not.toContain('Old')
})

it('explains an empty filtered list and clears search and status together',async()=>{
 mocks.repo.studentPage.mockResolvedValueOnce({items:[],total:0,hasMore:false})
 await render('/professional/students?q=Beatriz&status=attention')
 expect(container.textContent).toContain('Nenhum aluno encontrado para esta busca')
 const clear=[...container.querySelectorAll('button')].find(button=>button.textContent==='Limpar filtros')
 expect(clear).toBeDefined()
 await act(async()=>clear.click())
 await act(async()=>vi.advanceTimersByTimeAsync(220))
 expect(mocks.repo.studentPage).toHaveBeenLastCalledWith({search:'',status:'active',offset:0,limit:20})
 expect(container.querySelector('input').value).toBe('')
})

it('identifies a partial result count and keeps plan and activity readable in the student link',async()=>{
 mocks.repo.studentPage.mockResolvedValueOnce({items:[{studentUserId:'s',displayName:'Ana',currentProgram:{title:'Força'},lastActivityAt:'2026-11-03',attentionReasons:[]}],total:21,hasMore:true})
 await render()
 expect(container.textContent).toContain('1 de 21 alunos')
 const student=container.querySelector('a[href="/professional/students/s"]')
 expect(student.getAttribute('aria-label')).toBe('Abrir perfil de Ana')
 expect(student.textContent).toContain('Força')
 expect(student.textContent).toContain('Última atividade')
})

it('shows the missing plan once and keeps relationship status distinct',async()=>{
 mocks.repo.studentPage.mockResolvedValueOnce({items:[{studentUserId:'s',displayName:'Ana',currentProgram:null,attentionReasons:[]}],total:1})
 await render()
 const student=container.querySelector('a[href="/professional/students/s"]')
 expect(student.textContent.match(/Sem plano de treino/g)).toHaveLength(1)
 expect(student.querySelector('.management-status').textContent).toBe('Vínculo ativo')
})

function StudentDestination(){
 const location=useLocation()
 return <><output data-return-state>{JSON.stringify(location.state)}</output><Link to={location.state.studentsBackTo} state={{studentsScroll:location.state.studentsScroll}}>Voltar à lista</Link></>
}

it.each([0,720])('captures scroll %d when opening a student and restores the filtered list on return',async scroll=>{
 const originalScroll=Object.getOwnPropertyDescriptor(window,'scrollY')
 const scrollTo=vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
 try{
  Object.defineProperty(window,'scrollY',{configurable:true,value:40})
  await act(async()=>root.render(<MemoryRouter initialEntries={['/professional/students?q=Ana&status=attention']}><Routes><Route path="/professional/students" element={<ProfessionalStudents/>}/><Route path="/professional/students/:studentId" element={<StudentDestination/>}/></Routes></MemoryRouter>))
  await act(async()=>vi.advanceTimersByTimeAsync(220))
  Object.defineProperty(window,'scrollY',{configurable:true,value:scroll})
  await act(async()=>container.querySelector('a[href="/professional/students/s"]').click())
  expect(JSON.parse(container.querySelector('[data-return-state]').textContent)).toEqual({studentsBackTo:'/professional/students?q=Ana&status=attention',studentsScroll:scroll})
  await act(async()=>container.querySelector('a[href="/professional/students?q=Ana&status=attention"]').click())
  await act(async()=>vi.advanceTimersByTimeAsync(260))
  expect(container.querySelector('input').value).toBe('Ana')
  expect(mocks.repo.studentPage).toHaveBeenLastCalledWith({search:'Ana',status:'attention',offset:0,limit:20})
  expect(scrollTo).toHaveBeenCalledWith(0,scroll)
 }finally{
  if(originalScroll)Object.defineProperty(window,'scrollY',originalScroll)
  else delete window.scrollY
  scrollTo.mockRestore()
 }
})

it.each([{ctrlKey:true},{metaKey:true},{shiftKey:true},{altKey:true},{button:1}])('preserves native modified student links (%j)',async modifiers=>{
 await render('/professional/students?q=Ana&status=attention')
 const student=container.querySelector('a[href="/professional/students/s"]')
 const click=new MouseEvent('click',{bubbles:true,cancelable:true,button:0,...modifiers})
 await act(async()=>student.dispatchEvent(click))
 expect(click.defaultPrevented).toBe(false)
 expect(container.querySelector('a[href="/professional/students/s"]')).not.toBeNull()
 expect(container.querySelector('input').value).toBe('Ana')
})

it.each([
 ['active',null,[], '/plan'],
 ['active',{title:'Força'},['draft'], '/plan'],
 ['active',{title:'Força'},[], '?section=training'],
 ['revoked',null,[], '?section=training'],
])('directs a %s student to the right plan action and keeps separate history and progress links',async (relationshipStatus,currentProgram,attentionReasons,destination)=>{
 mocks.repo.studentPage.mockResolvedValueOnce({items:[{studentUserId:'s',displayName:'Ana',relationshipStatus,currentProgram,attentionReasons}],total:1})
 await render()
 expect([...container.querySelectorAll('.roster-shortcuts a')].map(a=>a.getAttribute('href'))).toEqual([destination,'?section=history','?section=evolution'].map(path=>'/professional/students/s'+path))
})

it('shows the situation and one contextual next action per student',async()=>{
 mocks.repo.studentPage.mockResolvedValueOnce({items:[
  {studentUserId:'draft',displayName:'Bruna',currentProgram:{title:'Força',versionNumber:3},attentionReasons:['draft']},
  {studentUserId:'idle',displayName:'Caio',currentProgram:{title:'Base'},attentionReasons:['inactive_7_days']},
  {studentUserId:'new',displayName:'Duda',currentProgram:null,attentionReasons:['without_program']},
 ],total:3})
 await render()
 const cards=[...container.querySelectorAll('.roster-card')]
 expect(cards[0].querySelector('.roster-situation').textContent).toContain('alterações do plano ainda não enviadas')
 expect(cards[0].querySelector('.roster-next-action').getAttribute('href')).toBe('/professional/students/draft/plan')
 expect(cards[0].querySelector('.roster-next-action').textContent).toContain('Continuar rascunho')
 expect(cards[0].textContent).toContain('Força · versão 3')
 expect(cards[1].querySelector('.roster-situation').textContent).toContain('últimos 7 dias')
 expect(cards[1].querySelector('.roster-next-action').getAttribute('href')).toBe('/professional/students/idle?section=evolution')
 expect(cards[1].querySelector('.roster-next-action').textContent).toContain('Revisar acompanhamento')
 expect(cards[2].querySelector('.roster-situation').textContent).toContain('sem plano de treino em uso')
 expect(cards[2].querySelector('.roster-next-action').getAttribute('href')).toBe('/professional/students/new/plan')
})
