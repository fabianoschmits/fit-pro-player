// @vitest-environment happy-dom
import  { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ auth: {}, repo: { previewInvite: vi.fn(), requestLink: vi.fn() } }))
vi.mock('../auth/AuthProvider.jsx', () => ({ useAuth: () => mocks.auth }))
vi.mock('../lib/supabase-client.js', () => ({ getBrowserSupabaseClient: () => null }))
vi.mock('../lib/professional-workflow.js', () => ({ createProfessionalWorkflowRepository: () => mocks.repo }))
import StudentProfessionalInvite from './StudentProfessionalInvite.jsx'
let root, container
beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = true; vi.clearAllMocks(); mocks.auth = { status: 'authenticated', user: { id: 's1' } }; mocks.repo.previewInvite.mockResolvedValue([{ professional_name: 'Ana Silva' }]); mocks.repo.requestLink.mockResolvedValue({}); container = document.createElement('div'); document.body.append(container); root = createRoot(container) })
afterEach(async () => { await act(async () => root.unmount()); container.remove() })
function Destination() { const { search } = useLocation(); return <p>Overview {search}</p> }
const render = async (path = '/student/professionals/add?code=AB12') => act(async () => root.render(<MemoryRouter initialEntries={[path]}><Link to="/student/professionals/add?code=CD34">Other code</Link><Routes><Route path="/student/professionals/add" element={<StudentProfessionalInvite />} /><Route path="/student/professionals" element={<Destination />} /></Routes></MemoryRouter>))
it('previews the code-bearing add route and requires explicit acceptance', async () => { await render(); expect(mocks.repo.previewInvite).toHaveBeenCalledWith('AB12'); expect(container.textContent).toContain('Ana Silva'); expect(mocks.repo.requestLink).not.toHaveBeenCalled(); await act(async () => [...container.querySelectorAll('button')].find(x => x.textContent === 'Solicitar vínculo').click()); expect(mocks.repo.requestLink).toHaveBeenCalledWith('AB12'); expect(container.textContent).toContain('Overview ?request=pending') })
it('puts a linked invite preview before the optional code editor',async()=>{
 await render()
 const preview=container.querySelector('.student-phone-invite-preview')
 const editor=container.querySelector('.student-phone-code-editor')
 expect(preview).not.toBeNull()
 expect(editor?.tagName).toBe('DETAILS')
 expect(editor.open).toBe(false)
 expect(preview.compareDocumentPosition(editor)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
 expect(container.querySelector('input').getAttribute('autocapitalize')).toBe('characters')
})
it('waits for the server to accept a request before opening the pending overview', async () => {
  let finish
  mocks.repo.requestLink.mockReturnValueOnce(new Promise(resolve=>{finish=resolve}))
  await render()
  const button=[...container.querySelectorAll('button')].find(x=>x.textContent==='Solicitar vínculo')
  await act(async()=>button.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1})))
  expect(mocks.repo.requestLink).toHaveBeenCalledExactlyOnceWith('AB12')
  expect(container.textContent).not.toContain('Overview ?request=pending')
  expect(button.getAttribute('aria-busy')).toBe('true')
  await act(async()=>finish({}))
  expect(container.textContent).toContain('Overview ?request=pending')
})
it('locks acceptance immediately against repeated clicks', async () => { let resolve; mocks.repo.requestLink.mockReturnValue(new Promise(r => { resolve = r })); await render(); const button = [...container.querySelectorAll('button')].find(x => x.textContent === 'Solicitar vínculo'); await act(async () => { button.click(); button.click() }); expect(mocks.repo.requestLink).toHaveBeenCalledTimes(1); expect(button.getAttribute('aria-busy')).toBe('true'); await act(async () => resolve({})) })
it('discards delayed previews when the query code changes', async () => { let resolve; mocks.repo.previewInvite.mockReturnValueOnce(new Promise(r => { resolve = r })); await render(); await act(async () => [...container.querySelectorAll('a')].find(x => x.textContent === 'Other code').click()); await act(async () => resolve([{ professional_name: 'Stale professional' }])); expect(container.textContent).not.toContain('Stale professional'); expect(container.querySelector('input').value).toBe('CD34') })
it('does not navigate after accepting an earlier query code', async () => { let resolve; mocks.repo.requestLink.mockReturnValueOnce(new Promise(r => { resolve = r })); await render(); await act(async () => [...container.querySelectorAll('button')].find(x => x.textContent === 'Solicitar vínculo').click()); await act(async () => [...container.querySelectorAll('a')].find(x => x.textContent === 'Other code').click()); await act(async () => resolve({})); expect(container.textContent).not.toContain('Overview ?request=pending'); expect(container.querySelector('input').value).toBe('CD34') })
it('clears a delayed account preview and has an anonymous session guard', async () => { let resolve; mocks.repo.previewInvite.mockReturnValueOnce(new Promise(r => { resolve = r })); await render(); mocks.auth = { status: 'anonymous', user: null }; await render(); await act(async () => resolve([{ professional_name: 'Other account preview' }])); expect(container.textContent).not.toContain('Other account preview'); expect(container.textContent).toContain('Entre na sua conta para acessar seus profissionais.'); expect(container.textContent).not.toContain('Consultando convite…') })
it('finishes stalled authentication with a usable return path', async () => { mocks.auth = { status: 'initializing', user: null }; const timer = vi.spyOn(window, 'setTimeout').mockImplementation(fn => { fn(); return 1 }); await render(); expect(container.textContent).toContain('Não foi possível confirmar sua sessão. Tente novamente.'); expect(container.textContent).not.toContain('Consultando convite…'); expect(container.querySelector('a[href="/student/professionals"]')).not.toBeNull(); timer.mockRestore() })
it('shows a verified invite profile accurately', async () => { mocks.repo.previewInvite.mockResolvedValue([{ professional_name: 'Ana Silva', verification_status: 'verified' }]); await render(); expect(container.textContent).toContain('Verificação: Verificado') })
it('keeps a failed acceptance on its action and allows immediate retry without losing the preview', async () => {
  mocks.repo.requestLink.mockRejectedValueOnce(new Error('offline'))
  await render()
  const action = [...container.querySelectorAll('button')].find(button => button.textContent === 'Solicitar vínculo')
  await act(async () => action.click())
  expect(action.getAttribute('data-state')).toBe('error')
  expect(action.disabled).toBe(false)
  expect(container.textContent).toContain('Ana Silva')
  expect(container.textContent).not.toContain('Overview ?request=pending')
  await act(async () => action.click())
  expect(mocks.repo.requestLink).toHaveBeenCalledTimes(2)
  expect(container.textContent).toContain('Overview ?request=pending')
})

it('explains request and acceptance before linking', async () => {
 await render()
 expect(container.textContent).toContain('Como funciona o vínculo')
 expect(container.textContent).toContain('decide se aceita')
 expect(container.textContent).toContain('só começa após o aceite')
})
