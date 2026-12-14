// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter} from 'react-router-dom'
import {beforeEach,afterEach,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({user:{id:'pro'},repo:{dashboardSummary:vi.fn(),studentPage:vi.fn(),linkRequests:vi.fn()}}))
vi.mock('../auth/AuthProvider.jsx',()=>({useAuth:()=>({user:mocks.user})}))
vi.mock('../lib/professional-workflow.js',()=>({createProfessionalWorkflowRepository:()=>mocks.repo}))
import ProfessionalDashboard from './ProfessionalDashboard.jsx'
let root,container
beforeEach(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;mocks.user={id:'pro'};mocks.repo.dashboardSummary.mockResolvedValue({activeStudents:24,todayWorkouts:8,today:[],recentActivity:[]});mocks.repo.studentPage.mockResolvedValue({items:[],total:27,hasMore:true});mocks.repo.linkRequests.mockResolvedValue({items:[],total:2});container=document.createElement('div');root=createRoot(container)})
afterEach(async()=>{await act(async()=>root.unmount());vi.clearAllMocks()})
const render=()=>act(async()=>root.render(<MemoryRouter><ProfessionalDashboard/></MemoryRouter>))
it('shows four real counts and the full attention total instead of the preview length',async()=>{await render();expect([...container.querySelectorAll('.management-overview strong')].map(e=>e.textContent)).toEqual(['24','8','27','2']);expect(container.querySelector('a[href$="status=attention"]')).not.toBeNull()})
it('keeps dashboard sources independent when pending requests fail',async()=>{mocks.repo.linkRequests.mockRejectedValueOnce(new Error('offline'));await render();expect(container.querySelector('.management-overview strong').textContent).toBe('24');expect(container.querySelector('[role="alert"]')).not.toBeNull();expect(container.querySelector('.professional-insights-preview')).toBeNull()})
it('shows requests directly and links recent activity to the real execution',async()=>{mocks.repo.linkRequests.mockResolvedValue({items:[{id:'req',displayName:'Ana',createdAt:'2026-12-01'}],total:1});mocks.repo.dashboardSummary.mockResolvedValue({activeStudents:1,todayWorkouts:0,today:[],recentActivity:[{id:'execution',studentUserId:'student',displayName:'Ana',startedAt:'2026-12-01',status:'completed'}]});await render();expect(container.querySelector('details.management-requests-details')).toBeNull();expect(container.querySelector('a[href="/professional/requests/req"]')).not.toBeNull();expect(container.querySelector('a[href$="execution=execution"]')).not.toBeNull()})
it('discards a late response from the previous account',async()=>{let resolve;mocks.repo.dashboardSummary.mockReturnValueOnce(new Promise(done=>resolve=done));await render();mocks.user={id:'other'};await render();await act(async()=>resolve({activeStudents:999,today:[]}));expect(container.textContent).not.toContain('999')})
it('does not substitute missing totals with zeros',async()=>{mocks.repo.studentPage.mockResolvedValueOnce({items:[]});await render();expect(container.querySelectorAll('.management-overview strong')[2].textContent).toBe('—')})
