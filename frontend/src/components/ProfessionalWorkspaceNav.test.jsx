// @vitest-environment happy-dom
import  { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { Window } from 'happy-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import ProfessionalWorkspaceNav from './ProfessionalWorkspaceNav.jsx'

let dom, root, container
beforeEach(() => { dom = new Window({ url: 'https://app.example/#/professional' }); globalThis.window = dom; globalThis.document = dom.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true; container = document.createElement('div'); document.body.append(container); root = createRoot(container) })
afterEach(async () => { await act(async () => root.unmount()); dom.close() })

describe('professional workspace navigation', () => {
  it('recognizes the legacy profile alias as the active profile destination', async () => {
    await act(async () => root.render(<MemoryRouter initialEntries={['/professional-profile?onboarding=1']}><ProfessionalWorkspaceNav /></MemoryRouter>))
    expect(container.querySelector('[aria-current="page"]')?.textContent).toContain('Perfil')
  })
  it('uses Hoje, Alunos, Convidar, Modelos and Mais as the only primary names', async () => {
    await act(async () => root.render(<MemoryRouter initialEntries={['/professional/students']}><ProfessionalWorkspaceNav pendingRequests={0} /></MemoryRouter>))
    const primary = [...container.querySelectorAll('nav > a')].map(a => [a.textContent, a.getAttribute('href')])
    expect(primary).toEqual([
      ['Hoje', '/professional'],
      ['Alunos', '/professional/students'],
      ['Convidar', '/professional/invites'],
      ['Modelos', '/professional/templates'],
    ])
    expect(container.querySelector('.professional-nav-more-toggle')?.textContent).toBe('Mais')
    expect(container.querySelector('[aria-current="page"]')?.textContent).toBe('Alunos')
    expect(container.querySelector('.professional-nav-badge')).toBeNull()
  })
  it('badges Convidar with pending requests and opens the Mais destinations', async () => {
    await act(async () => root.render(<MemoryRouter initialEntries={['/professional/requests/r1']}><ProfessionalWorkspaceNav pendingRequests={3} /></MemoryRouter>))
    const invite = container.querySelector('a[href="/professional/invites"]')
    expect(invite.querySelector('.professional-nav-badge')?.textContent).toBe('3')
    expect(invite.getAttribute('aria-label')).toContain('3 pedidos aguardando resposta')
    expect(invite.getAttribute('aria-current')).toBe('page')
    const panel = container.querySelector('.professional-nav-more-panel')
    expect(panel.dataset.open).toBeUndefined()
    await act(async () => container.querySelector('.professional-nav-more-toggle').click())
    expect(panel.dataset.open).toBe('true')
    expect([...panel.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Acompanhamento', '/professional/insights'],
      ['Ciclos de treino', '/professional/periodization'],
      ['Perfil profissional', '/professional/profile'],
      ['Voltar ao aplicativo', '/home'],
    ])
  })
})
