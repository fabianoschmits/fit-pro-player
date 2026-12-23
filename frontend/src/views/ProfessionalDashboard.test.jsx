// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter} from 'react-router-dom'
import {beforeEach,afterEach,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({user:{id:'pro'},repo:{dashboardSummary:vi.fn(),studentPage:vi.fn(),linkRequests:vi.fn().mockResolvedValue({items:[],total:0})}}))
vi.mock('../auth/AuthProvider.jsx',()=>({useAuth:()=>({user:mocks.user})}))
vi.mock('../lib/professional-workflow.js',()=>({createProfessionalWorkflowRepository:()=>mocks.repo}))
vi.mock('../components/professional/insights/ProfessionalInsightsPreview.jsx',()=>({default:()=>null}))
import ProfessionalDashboard from './ProfessionalDashboard.jsx'
let root,container
beforeEach(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;mocks.repo.dashboardSummary.mockResolvedValue({activeStudents:24,todayWorkouts:8,attentionStudents:3,today:[{studentUserId:'s',displayName:'Ana',workoutTitle:'A'}]});mocks.repo.studentPage.mockResolvedValue({items:[]});container=document.createElement('div');root=createRoot(container)})
afterEach(async()=>{await act(async()=>root.unmount());vi.clearAllMocks()})
it('renders server counts and scoped student cards with no publication workflow',async()=>{await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>));expect(container.textContent).toContain('24');expect(container.textContent).toContain('8');expect(container.querySelector('a[href="/professional/students/s"]')).not.toBeNull();expect(mocks.repo.studentPage).toHaveBeenCalledWith({status:'attention',limit:10});expect(container.textContent).not.toContain('Publicar')})
it('ignores a response from the previous account',async()=>{let resolve;mocks.repo.dashboardSummary.mockReturnValueOnce(new Promise(r=>resolve=r));await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>));mocks.user={id:'other'};await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>));await act(async()=>resolve({activeStudents:999,today:[]}));expect(container.textContent).not.toContain('999')})
it('opens a pending request profile without accepting from the dashboard',async()=>{
 mocks.repo.linkRequests.mockResolvedValueOnce({items:[{id:'request',studentUserId:'student',displayName:'João Silva',createdAt:'2026-11-03'}],total:1})
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 expect(container.querySelector('.agenda-requests')).not.toBeNull()
 expect(container.querySelector('.professional-dashboard-actions a[href$="section=requests"] strong').textContent).toBe('1')
 expect(container.querySelector('a[href="/professional/requests/request"]').textContent).toContain('João Silva')
 expect(container.textContent).toContain('Aguardando resposta')
 expect(container.textContent).not.toContain('Aceitar')
})

it('uses the full attention total without confusing it with a paginated preview',async()=>{
 mocks.repo.studentPage.mockResolvedValueOnce({items:[{studentUserId:'pending',displayName:'Pending'}],total:27,hasMore:true})
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 expect(container.querySelector('.agenda-tabs button:last-child strong').textContent).toBe('27')
 await act(async()=>container.querySelector('.agenda-tabs button:last-child').click())
 expect(container.querySelector('section a[href$="status=attention"]')).not.toBeNull()
})

it('shows an unknown attention count when the filtered endpoint does not provide a total',async()=>{
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 expect(container.querySelector('.agenda-tabs button:last-child strong').textContent).toBe('—')
})

it('shows real initial loading without claiming an empty student queue',async()=>{
 let resolve
 mocks.repo.dashboardSummary.mockReturnValueOnce(new Promise(done=>resolve=done))
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 expect(container.querySelector('.professional-dashboard-loading[role="status"]')?.textContent).toContain('Carregando sua área profissional…')
 expect(container.textContent).not.toContain('Nenhuma pendência identificada.')
 expect(container.textContent).not.toContain('Nenhum treino previsto hoje.')
 expect(container.querySelector('.professional-dashboard-actions a[href="/professional/invites"]')?.getAttribute('aria-label')).toBe('Convidar aluno')
 await act(async()=>resolve({activeStudents:0,todayWorkouts:0,today:[]}))
 expect(container.querySelector('.professional-dashboard-loading')).toBeNull()
})

it('opens the corresponding draft directly from attention and restores today on demand',async()=>{
 mocks.repo.studentPage.mockResolvedValueOnce({items:[{studentUserId:'draft',displayName:'Bruna',attentionReasons:['draft'],currentProgram:{title:'Plano A'}}],total:1})
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 const [today,attention]=container.querySelectorAll('.agenda-tabs button')
 expect(container.querySelector('.agenda-session').getAttribute('href')).toBe('/professional/students/s?section=training')
 await act(async()=>attention.click())
 expect(attention.getAttribute('aria-pressed')).toBe('true')
 expect(container.querySelector('.agenda-session').getAttribute('href')).toBe('/professional/students/draft/plan')
 expect(container.querySelector('a[href="/professional/students/draft"]')?.textContent).toContain('Alterações não enviadas')
 await act(async()=>today.click())
 expect(today.getAttribute('aria-pressed')).toBe('true')
 expect(container.querySelector('.agenda-queue').textContent).not.toContain('Bruna')
})

it('links a completed session to the corresponding execution and excludes resolved requests',async()=>{
 mocks.repo.dashboardSummary.mockResolvedValueOnce({today:[{studentUserId:'s',displayName:'Ana',workoutTitle:'A',executionId:'abc',status:'completed'}]})
 mocks.repo.linkRequests.mockResolvedValueOnce({items:[{id:'r',status:'accepted',displayName:'Beatriz'}],total:1})
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 expect(container.querySelector('.agenda-session').getAttribute('href')).toBe('/professional/students/s?section=history&execution=abc')
 expect(container.querySelector('.agenda-requests')).toBeNull()
 expect(container.querySelector('.pending-count')).toBeNull()
})

it('keeps the work queue visible when the requests block fails',async()=>{
 mocks.repo.linkRequests.mockRejectedValueOnce(new Error('offline'))
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 expect(container.querySelector('.coach-agenda')).not.toBeNull()
 expect(container.querySelector('a[href="/professional/students/s"]')).not.toBeNull()
 expect(container.querySelector('.agenda-requests [role="alert"]')).not.toBeNull()
})

it('keeps pending decisions visible when the summary block fails',async()=>{
 mocks.repo.dashboardSummary.mockRejectedValueOnce(new Error('offline'))
 mocks.repo.linkRequests.mockResolvedValueOnce({items:[{id:'request',studentUserId:'student',displayName:'João Silva',createdAt:'2026-11-03'}],total:1})
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 expect(container.querySelector('a[href="/professional/requests/request"]')?.textContent).toContain('João Silva')
 expect(container.querySelector('.coach-agenda [role="alert"]')).not.toBeNull()
 expect(container.textContent).not.toContain('Nenhum treino previsto hoje.')
})
