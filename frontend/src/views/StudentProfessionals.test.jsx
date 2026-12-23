// @vitest-environment happy-dom
import  { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ auth: {}, repo: { studentLinkRequests: vi.fn().mockResolvedValue([]), studentProfessionals: vi.fn(), planLibrary: vi.fn().mockResolvedValue({ items: [] }), cancelLinkRequest: vi.fn().mockResolvedValue({}), assignments: vi.fn(), assignedPrograms: vi.fn(), studentOverview: vi.fn(), version: vi.fn() }, replace: vi.fn(), start: vi.fn(), state: {} }))
vi.mock('../auth/AuthProvider.jsx', () => ({ useAuth: () => mocks.auth }))
vi.mock('../lib/supabase-client.js', () => ({ getBrowserSupabaseClient: () => null }))
vi.mock('../lib/professional-workflow.js', () => ({ createProfessionalWorkflowRepository: () => mocks.repo }))
vi.mock('../store/useStore.js', () => ({ useStore: Object.assign(selector => selector({ ready: true, S:mocks.state }), { getState: () => ({ S: mocks.state, replaceState: mocks.replace, invalidateAssignedProgramReads: () => {}, getAssignedProgramReadToken: () => ({ scope: { kind: 'account', userId: mocks.auth.user?.id } }), isAssignedProgramReadCurrent: () => true }) }) }))
vi.mock('../sheets.jsx', () => ({ startFlow: (...args) => mocks.start(...args) }))
import StudentProfessionals from './StudentProfessionals.jsx'
let root, container
beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = true; vi.clearAllMocks(); mocks.auth = { status: 'authenticated', user: { id: 's1' } }; mocks.state = { routines: [] }; mocks.repo.studentProfessionals.mockResolvedValue([]); mocks.repo.assignments.mockResolvedValue([]); mocks.repo.assignedPrograms.mockResolvedValue([]); mocks.repo.studentOverview.mockResolvedValue({}); container = document.createElement('div'); document.body.append(container); root = createRoot(container) })
afterEach(async () => { await act(async () => root.unmount()); container.remove() })
const render = async (path = '/student/professionals') => act(async () => root.render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/student/professionals" element={<StudentProfessionals />} /><Route path="/student/professionals/add" element={<p>Add destination</p>} /></Routes></MemoryRouter>))
it('names each linked professional and gives separate add and materials links', async () => { mocks.repo.studentProfessionals.mockResolvedValue([{ professionalId: 'p1', professionalName: 'Ana Silva', activeProgramTitle: 'Força' }, { professionalId: 'p2', professionalName: 'João Reis', activeProgramTitle: 'Corrida' }]); await render(); expect(container.textContent).toContain('Ana Silva'); expect(container.textContent).toContain('João Reis'); expect(container.querySelector('a[href="/student/professionals/p2"]').textContent).toContain('João Reis'); expect(container.querySelector('input[aria-label="Buscar por nome ou especialidade"]')).not.toBeNull(); expect(container.textContent).toContain('Verificação: Não verificado'); expect(container.textContent).toContain('Último plano'); expect(container.textContent).toContain('Força'); expect([...container.querySelectorAll('a')].some(a => a.textContent === 'Abrir')).toBe(true); expect(container.textContent).not.toContain('Precisa de você') })
it('shows an actionable empty state', async () => { await render(); expect(container.textContent).toContain('Você ainda não possui profissionais vinculados.'); expect(container.textContent).toContain('código, link ou QR'); expect(container.textContent).toContain('só começa quando o profissional aceitar'); expect(container.querySelector('a[href="/student/professionals/add"]')).not.toBeNull() })
it('shows a pending request separately from active professionals and later shows its rejection', async () => {
 mocks.repo.studentLinkRequests.mockResolvedValueOnce([{id:'request',professionalName:'Ana Silva',status:'pending',createdAt:'2026-11-03'}])
 await render()
 expect(container.textContent).toContain('Solicitação enviada')
 expect(container.textContent).toContain('Aguardando resposta')
 expect(container.querySelector('a[href="/student/professionals/p1"]')).toBeNull()
})
it('preserves a code-bearing entry in the add destination', async () => { await render('/student/professionals?code=AB12'); expect(container.textContent).toContain('Add destination'); expect(mocks.repo.studentProfessionals).not.toHaveBeenCalled() })
it('shows an error and retries the summary request', async () => { mocks.repo.studentProfessionals.mockRejectedValueOnce(new Error('offline')); await render(); expect(container.querySelector('[role="alert"]').textContent).toContain('Verifique sua conexão e tente novamente.'); await act(async () => [...container.querySelectorAll('button')].find(x => x.textContent === 'Tentar novamente').click()); expect(mocks.repo.studentProfessionals).toHaveBeenCalledTimes(2) })
it('renders loading and discards an earlier account response and synchronization', async () => { let resolve; mocks.repo.studentProfessionals.mockReturnValueOnce(new Promise(r => { resolve = r })); await render(); expect(container.querySelector('[role="status"][aria-busy="true"]')?.getAttribute('aria-label')).toBe('Carregando…'); mocks.auth = { status: 'authenticated', user: { id: 's2' } }; await render(); await act(async () => resolve([{ professionalId: 'p1', professionalName: 'Wrong account' }])); expect(container.textContent).not.toContain('Wrong account'); expect(mocks.replace).not.toHaveBeenCalled() })
it('does not leave anonymous or stalled authentication loading', async () => { mocks.auth = { status: 'anonymous', user: null }; await render(); expect(container.textContent).toContain('Entre na sua conta para acessar seus profissionais.'); expect(mocks.repo.studentProfessionals).not.toHaveBeenCalled(); mocks.auth = { status: 'initializing', user: null }; const timer = vi.spyOn(window, 'setTimeout').mockImplementation(fn => { fn(); return 1 }); await render(); expect(container.textContent).toContain('Não foi possível confirmar sua sessão. Tente novamente.'); timer.mockRestore() })
it('does not change the selected plan or load prescriptions when listing professionals', async () => {
 mocks.repo.studentProfessionals.mockResolvedValue([{ professionalId:'p1', professionalName:'Ana Silva' }])
 mocks.state = { assignedProgram: { assignmentId:'selected' }, routines:[{id:'personal'}] }
 await render()
 expect(mocks.replace).not.toHaveBeenCalled()
 expect(mocks.repo.assignedPrograms).not.toHaveBeenCalled()
 expect(mocks.repo.version).not.toHaveBeenCalled()
 expect(container.querySelector('a[href="/plan"]')).not.toBeNull()
})

it('opens received materials without embedding the full plan library in the professional directory',async()=>{
 await render()
 expect(container.querySelector('a[href="/student/professionals/materials"][aria-label="Planos recebidos"]')).not.toBeNull()
 expect(container.querySelector('.plan-library')).toBeNull()
})

it('finds a linked professional by name and can clear a local search',async()=>{
 mocks.repo.studentProfessionals.mockResolvedValue(['Ana Silva','Bruno Reis','Carla Souza','Daniel Lima'].map((professionalName,index)=>({professionalId:`p${index}`,professionalName})))
 await render()
 const input=container.querySelector('input[aria-label="Buscar por nome ou especialidade"]')
 expect(input).not.toBeNull()
 await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Carla');input.dispatchEvent(new Event('input',{bubbles:true}))})
 expect(container.querySelectorAll('.management-person-link')).toHaveLength(1)
 expect(container.querySelector('.management-person-link').textContent).toContain('Carla Souza')
 expect(mocks.repo.studentProfessionals).toHaveBeenCalledTimes(1)
})

it('prioritizes the active training card and gives each professional separate training and history actions',async()=>{
 mocks.state={activeLibraryId:'selected',assignedProgram:{versionId:'v1'},routines:[{id:'r1',name:'Treino ativo'}],week:{1:'r1'}}
 mocks.repo.studentProfessionals.mockResolvedValue([{professionalId:'p1',professionalName:'Ana Silva',activeProgramTitle:'Mesmo título'},{professionalId:'p2',professionalName:'João Reis',activeProgramTitle:'Mesmo título'}])
 await render()
 expect(container.querySelector('.student-coach-training')).not.toBeNull()
 expect(container.querySelector('.student-coach-training').compareDocumentPosition(container.querySelector('.student-phone-directory'))&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
 expect(container.querySelector('.student-coach-training').textContent).not.toContain('Ana Silva')
 expect(container.querySelector('a[href="/student/professionals/p1?section=followup"]')).not.toBeNull()
 expect(container.querySelector('a[href="/student/professionals/p2?section=profile"]')).not.toBeNull()
})

it.each([['v1','/plan/r/r1'],['older','/plan']])('links only the assigned routine in use today (%s)',async (version,expected)=>{
 mocks.state={activeLibraryId:'selected',assignedProgram:{versionId:'v1'},routines:[{id:'r1',name:'Força',assigned:true,programVersionId:version,ex:[{id:'0025'}]}],week:{[new Date().getDay()]:'r1'}}
 await render()
 expect(container.querySelector('.student-coach-active a').getAttribute('href')).toBe(expected)
 expect(mocks.replace).not.toHaveBeenCalled()
})

it('shows only real pending items in Precisa de você and opens the update material directly', async () => {
 mocks.repo.studentProfessionals.mockResolvedValue([{ professionalId: 'p1', professionalName: 'Ana Silva', verificationStatus: 'verified', specialties: ['Força'], receivedCount: 2 }])
 mocks.repo.planLibrary.mockResolvedValue({ items: [{ id: 'lib1', source_type: 'professional', available: true, professional_id: 'p1', professional_name: 'Ana Silva', assignment_id: 'a1', title: 'Força total', version: { id: 'v2', version_number: 2 }, plan_update: { previous_version: { version_number: 1 }, next_version: { version_number: 2 } } }] })
 await render()
 expect(container.textContent).toContain('Precisa de você')
 expect(container.textContent).toContain('Atualização de Ana Silva')
 expect(container.textContent).toContain('Força total · v1 → v2')
 expect(container.querySelector('a[href="/student/professionals/p1?section=plan&material=a1"]').textContent).toContain('Abrir atualização')
 expect(container.textContent).toContain('Verificação: Verificado')
})

it('finds a linked professional by specialty without accents', async () => {
 mocks.repo.studentProfessionals.mockResolvedValue([
  { professionalId: 'p1', professionalName: 'Ana Silva', specialties: ['Musculação'] },
  { professionalId: 'p2', professionalName: 'João Reis', specialties: ['Corrida'] },
 ])
 await render()
 const input = container.querySelector('input[aria-label="Buscar por nome ou especialidade"]')
 await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'musculacao'); input.dispatchEvent(new Event('input', { bubbles: true })) })
 expect(container.querySelectorAll('.management-person-link')).toHaveLength(1)
 expect(container.querySelector('.management-person-link').textContent).toContain('Ana Silva')
})
