// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter} from 'react-router-dom'
import {beforeEach,afterEach,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({user:{id:'pro'},repo:{dashboardSummary:vi.fn(),studentPage:vi.fn(),linkRequests:vi.fn().mockResolvedValue({items:[],total:0})}}))
vi.mock('../auth/AuthProvider.jsx',()=>({useAuth:()=>({user:mocks.user})}))
vi.mock('../lib/professional-workflow.js',()=>({createProfessionalWorkflowRepository:()=>mocks.repo}))
import ProfessionalDashboard from './ProfessionalDashboard.jsx'
let root,container
beforeEach(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;mocks.repo.dashboardSummary.mockResolvedValue({activeStudents:24,todayWorkouts:8,attentionStudents:3,today:[{studentUserId:'s',displayName:'Ana',workoutTitle:'A'}]});mocks.repo.studentPage.mockResolvedValue({items:[]});container=document.createElement('div');root=createRoot(container)})
afterEach(async()=>{await act(async()=>root.unmount());vi.clearAllMocks()})
it('renders server counts and scoped student cards with no publication workflow',async()=>{await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>));expect(container.textContent).toContain('24');expect(container.textContent).toContain('8');expect(container.querySelector('a[href="/professional/students/s"]')).not.toBeNull();expect(mocks.repo.studentPage).toHaveBeenCalledWith({status:'attention',limit:10});expect(container.textContent).not.toContain('Publicar')})
it('ignores a response from the previous account',async()=>{let resolve;mocks.repo.dashboardSummary.mockReturnValueOnce(new Promise(r=>resolve=r));await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>));mocks.user={id:'other'};await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>));await act(async()=>resolve({activeStudents:999,today:[]}));expect(container.textContent).not.toContain('999')})
it('opens a pending request profile without accepting from the dashboard',async()=>{
 mocks.repo.linkRequests.mockResolvedValueOnce({items:[{id:'request',studentUserId:'student',displayName:'João Silva',createdAt:'2026-11-03'}],total:1})
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 const details = container.querySelector('details.management-requests-details')
 expect(details).not.toBeNull()
 expect(details.open).toBe(false)
 expect(container.textContent).toContain('Solicitações de vínculo · 1')
 expect(container.querySelector('a[href="/professional/requests/request"]').textContent).toContain('João Silva')
 expect(container.textContent).toContain('Aguardando resposta')
 expect(container.textContent).not.toContain('Aceitar')
 details.open = true
 expect(details.open).toBe(true)
})

it('uses the full attention total without confusing it with a paginated preview',async()=>{
 mocks.repo.studentPage.mockResolvedValueOnce({items:[{studentUserId:'pending',displayName:'Pending'}],total:27,hasMore:true})
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 expect(container.querySelector('.management-overview a[href$="status=attention"] strong').textContent).toBe('27')
 expect(container.querySelector('section a[href$="status=attention"]')).not.toBeNull()
})

it('shows an unknown attention count when the filtered endpoint does not provide a total',async()=>{
 await act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
 expect(container.querySelector('.management-overview a[href$="status=attention"] strong').textContent).toBe('—')
})
