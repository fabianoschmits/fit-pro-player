// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ repo: { linkRequestDetail: vi.fn(), acceptLinkRequest: vi.fn(), rejectLinkRequest: vi.fn() } }))
vi.mock('../auth/AuthProvider.jsx', () => ({ useAuth: () => ({ user: { id: 'pro' } }) }))
vi.mock('../lib/professional-workflow.js', () => ({ createProfessionalWorkflowRepository: () => mocks.repo }))
import ProfessionalLinkRequestPage from './ProfessionalLinkRequestPage.jsx'
let root, container
beforeEach(() => {
 globalThis.IS_REACT_ACT_ENVIRONMENT = true
 vi.clearAllMocks()
 mocks.repo.linkRequestDetail.mockResolvedValue({ id: 'request', status: 'pending', studentUserId: 's', displayName: 'João Silva', createdAt: '2026-11-03' })
 mocks.repo.acceptLinkRequest.mockResolvedValue({ id: 'new-cycle' })
 mocks.repo.rejectLinkRequest.mockResolvedValue({ status: 'rejected' })
 container = document.createElement('div'); document.body.append(container); root = createRoot(container)
})
afterEach(async () => { await act(async () => root.unmount()); container.remove() })
const render = (path='/professional/requests/request') => act(async () => root.render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/professional/requests/:requestId" element={<ProfessionalLinkRequestPage />} /><Route path="/professional/invites" element={<p>Solicitações atualizadas</p>} /></Routes></MemoryRouter>))
it.each(['Aceitar', 'Recusar'])('shows the request profile and protects %s from double clicks and opposing actions', async label => {
 let resolve
 const operation = label === 'Aceitar' ? mocks.repo.acceptLinkRequest : mocks.repo.rejectLinkRequest
 operation.mockImplementationOnce(() => new Promise(done => { resolve = done }))
 await render()
 expect(container.textContent).toContain('João Silva')
 expect(container.textContent).toContain('Aguardando resposta')
 expect(container.textContent).not.toContain('Plano atual')
 const buttons = [...container.querySelectorAll('button')]
 await act(async () => { buttons.find(button => button.textContent === label).click(); buttons.find(button => button.textContent === label).click(); buttons.find(button => button.textContent === (label === 'Aceitar' ? 'Recusar' : 'Aceitar')).click() })
 expect(operation).toHaveBeenCalledExactlyOnceWith('request')
 expect((label === 'Aceitar' ? mocks.repo.rejectLinkRequest : mocks.repo.acceptLinkRequest)).not.toHaveBeenCalled()
 expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
 await act(async () => resolve({}))
 if (label === 'Aceitar') {
  expect(container.textContent).toContain('Vínculo aceito')
  expect(container.querySelector('a[href="/professional/students/s/plan"]')?.textContent).toBe('Montar plano')
  expect(container.querySelector('a[href="/professional/students/s"]')?.textContent).toBe('Ver aluno')
  expect(container.textContent).not.toContain('Solicitações atualizadas')
 } else {
  expect(container.textContent).toContain('Solicitações atualizadas')
 }
})
it('keeps a failed decision visible and allows retry', async () => {
 mocks.repo.acceptLinkRequest.mockRejectedValueOnce(new Error('offline'))
 await render()
 await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Aceitar').click())
 expect(container.querySelector('[role="alert"]')).not.toBeNull()
 expect(container.textContent).toContain('João Silva')
 expect(container.querySelector('[data-state="error"]')).not.toBeNull()
})

it('keeps resolved request data visible without offering another decision', async () => {
 mocks.repo.linkRequestDetail.mockResolvedValueOnce({id:'request',status:'accepted',studentUserId:'s',displayName:'João Silva',createdAt:'2026-11-03',resolvedAt:'2026-11-04'})
 await render()
 expect(container.textContent).toContain('Aceito')
 expect(container.textContent).toContain('Respondido em')
 expect(container.querySelector('[aria-label="Responder à solicitação"]')).toBeNull()
 expect(container.querySelector('a[href="/professional/students/s/plan"]')?.textContent).toBe('Montar plano')
 expect(container.querySelector('a[href="/professional/invites?section=requests&requestStatus=history"]')).not.toBeNull()
})

it('returns a resolved detail to the same history page',async()=>{
 mocks.repo.linkRequestDetail.mockResolvedValueOnce({id:'request',status:'rejected',studentUserId:'s',displayName:'João Silva',createdAt:'2026-11-03',resolvedAt:'2026-11-04'})
 await render('/professional/requests/request?from=history&requestPage=2')
 expect(container.querySelector('a[href="/professional/invites?section=requests&requestStatus=history&requestPage=2"]')).not.toBeNull()
 expect(container.querySelector('[aria-label="Responder à solicitação"]')).toBeNull()
})
