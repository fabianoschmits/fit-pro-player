// @vitest-environment happy-dom
import  { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ auth:{status:'authenticated',user:{id:'a'}}, role:vi.fn(), requests:vi.fn(), library:vi.fn() }))
vi.mock('../auth/AuthProvider.jsx', () => ({ useAuth:() => mocks.auth }))
vi.mock('../lib/supabase-client.js', () => ({getBrowserSupabaseClient:() => null}))
vi.mock('../lib/professional-workflow.js', () => ({createProfessionalWorkflowRepository:() => ({professionalRole:mocks.role, studentLinkRequests:mocks.requests, planLibrary:mocks.library})}))
import More from './More.jsx'
import { useStore } from '../store/useStore.js'
let root, container
function Location() { return <output>{useLocation().pathname}</output> }
const render = () => act(async () => root.render(<MemoryRouter><More /><Location /></MemoryRouter>))
beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = true; container=document.createElement('div');document.body.append(container);root=createRoot(container);mocks.auth={status:'authenticated',user:{id:'a'}};mocks.role.mockReset(); mocks.requests.mockReset().mockResolvedValue([]); mocks.library.mockReset().mockResolvedValue({items:[]}) })
afterEach(async () => { await act(async () => root.unmount()); container.remove() })
it('opens the canonical profile workspace from More', async () => {
  mocks.role.mockResolvedValue(true); await render()
  const row=[...container.querySelectorAll('[role="button"],button')].find(element => element.textContent.includes('Perfil profissional'))
  await act(async () => row.click())
  expect(container.querySelector('output').textContent).toBe('/professional/profile')
})
it('offers profile creation to an account without professional access', async () => {
  mocks.role.mockResolvedValue(false); await render()
  const row=[...container.querySelectorAll('button')].find(element => element.textContent.includes('Tornar-se profissional'))
  expect(row).toBeTruthy()
  await act(async () => row.click())
  expect(container.querySelector('output').textContent).toBe('/professional/profile')
})
it.each([
  ['', 'Conectado à sua conta'],
  ['   ', 'Conectado à sua conta'],
  ['Ana Silva', 'Ana Silva'],
])('identifies a signed-in account with profile name %j without a guest label', async (name, expected) => {
  mocks.role.mockResolvedValue(false)
  mocks.auth.user.email = 'ana@example.com'
  useStore.setState({ S: { ...useStore.getState().S, profile: { name } } })
  await render()
  expect(container.querySelector('.more-account-copy strong').textContent).toBe(expected)
  expect(container.querySelector('.more-account-copy > span').textContent).toBe('ana@example.com')
  expect(container.querySelector('.more-account-card').textContent).not.toContain('Modo convidado')
})
it('keeps guest identification for an anonymous account without a name', async () => {
  mocks.auth = { status: 'anonymous', user: null }
  useStore.setState({ S: { ...useStore.getState().S, profile: { name: '' } } })
  await render()
  expect(container.querySelector('.more-account-copy strong').textContent).toBe('Modo convidado')
  expect(container.querySelector('.more-account-card').textContent).not.toContain('Conectado à sua conta')
})
it('does not expose professional entries from a previous account response', async () => {
  let resolve; mocks.role.mockImplementationOnce(() => new Promise(done => { resolve=done })).mockResolvedValue(false)
  await render(); mocks.auth={status:'authenticated',user:{id:'b'}}; await render()
  await act(async () => resolve(true))
  expect(container.textContent).not.toContain('Área profissional')
  expect(container.textContent).not.toContain('Perfil profissional')
  expect(container.textContent).toContain('Meus profissionais')
})

it('highlights Meus profissionais under Acompanhamento with a real pending badge', async () => {
  mocks.role.mockResolvedValue(false)
  mocks.requests.mockResolvedValue([{status:'pending'},{status:'accepted'}])
  mocks.library.mockResolvedValue({items:[{id:'lib1',source_type:'professional',available:true,plan_update:{},version:{id:'v2'}}]})
  await render()
  expect(container.textContent).toContain('Acompanhamento')
  const badge = container.querySelector('.more-pending-badge')
  expect(badge).not.toBeNull()
  expect(badge.textContent).toBe('2')
  expect(badge.getAttribute('aria-label')).toBe('2 pendências')
  const followup = container.textContent.indexOf('Acompanhamento')
  const become = container.textContent.indexOf('Tornar-se profissional')
  expect(followup).toBeGreaterThan(-1)
  expect(become).toBeGreaterThan(followup)
  expect(container.textContent.indexOf('Conta')).toBeLessThan(become)
})

it('hides the badge when nothing is pending', async () => {
  mocks.role.mockResolvedValue(true)
  await render()
  expect(container.querySelector('.more-pending-badge')).toBeNull()
  expect(container.textContent).toContain('Área profissional')
  expect(container.textContent).not.toContain('Tornar-se profissional')
})
