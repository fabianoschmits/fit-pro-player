// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TabBar from './TabBar.jsx'

const mocks = vi.hoisted(() => ({ auth: { status: 'anonymous' }, state: {} }))
vi.mock('../store/useStore.js', () => ({ useStore: selector => selector(mocks.state) }))
vi.mock('../auth/AuthProvider.jsx', () => ({ useAuth: () => mocks.auth }))

let container, root
const click = element => act(() => element.click())
function Location() { return <output>{useLocation().pathname}</output> }
function render(path = '/home', onStart = vi.fn()) {
  act(() => root.render(<MemoryRouter initialEntries={[path]}><TabBar onStart={onStart} /><Location /></MemoryRouter>))
}
const dialItem = key => container.querySelector(`[data-dial-key="${key}"]`)
const toggle = () => container.querySelector('.dial-toggle')

beforeEach(() => {
  window.localStorage.clear()
  mocks.auth = { status: 'authenticated', user: { id: 'aluno-1' } }
  mocks.state = {
    S: { onboardingDone: true, active: null, routines: [{ id: 'r1', ex: [{}] }], week: {}, dayPlan: {} },
    user: null, isGuest: () => false,
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  })
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(390)
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})

describe('menu em arco oficial (todas as telas do cliente, mobile)', () => {
  it('mostra o botão central fechado e abre o arco com menus principais', () => {
    render()
    expect(toggle()).not.toBeNull()
    expect(toggle().querySelector('img.dial-toggle-logo')?.getAttribute('src')).toBe('/fpp-wordmark.svg')
    expect(container.querySelector('#tabbar').className).toContain('is-dial')
    expect(container.querySelector('.dial-wrap').className).not.toContain('is-open')
    click(toggle())
    expect(container.querySelector('.dial-wrap').className).toContain('is-open')
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
    for (const key of ['home', 'plan', 'start', 'progress', 'community', 'account', 'more']) {
      expect(dialItem(key), key).not.toBeNull()
    }
    expect(dialItem('home').getAttribute('aria-current')).toBe('page')
    click(toggle())
    expect(container.querySelector('.dial-wrap').className).not.toContain('is-open')
  })

  it('mostra o dial para cliente convidado/local, sem menu antigo', () => {
    mocks.auth = { status: 'anonymous', user: null }
    mocks.state.isGuest = () => true
    render()
    expect(toggle()).not.toBeNull()
    expect(toggle().querySelector('img.dial-toggle-logo')?.getAttribute('src')).toBe('/fpp-wordmark.svg')
    expect(container.querySelector('#tabbar').className).toContain('is-dial')
  })

  it('ícone com nome embaixo sempre visível; focar/passar só amplia (salto)', () => {
    render()
    click(toggle())
    expect(container.querySelector('.dial-item.is-highlight')).toBeNull()
    expect(container.querySelector('.dial-arc')).toBeNull()
    const plan = dialItem('plan')
    expect(plan.getAttribute('aria-label')).toContain('Plano')
    expect(plan.querySelector('.dial-item-label').textContent).toContain('Plano')
    act(() => plan.focus())
    expect(plan.className).toContain('is-highlight')
    act(() => plan.blur())
    expect(container.querySelector('.dial-item.is-highlight')).toBeNull()
    expect(plan.querySelector('.dial-item-label').textContent).toContain('Plano')
  })

  it('abre submenu no arco, centro mostra área/Voltar e navega ao destino real', () => {
    render()
    click(toggle())
    click(dialItem('progress'))
    // nível 2: submenus reais da Evolução, sem sair da página
    expect(container.querySelector('output').textContent).toBe('/home')
    for (const key of ['progress-main', 'progress-weekly', 'progress-compare', 'progress-exercises',
      'progress-muscles', 'progress-activity', 'progress-weight', 'progress-history',
      'progress-body', 'progress-photos']) {
      expect(dialItem(key), key).not.toBeNull()
    }
    const back = container.querySelector('.dial-center--back')
    expect(back.textContent).toContain('Evolução')
    click(back)
    expect(dialItem('plan')).not.toBeNull()
    click(dialItem('plan'))
    expect(dialItem('plan-library')).not.toBeNull()
    expect(dialItem('plan-professionals')).not.toBeNull()
    click(dialItem('plan-library'))
    expect(container.querySelector('output').textContent).toBe('/library')
  })

  it('Mais fecha o dial e abre o painel lateral existente, sem dial atrás', () => {
    render()
    click(toggle())
    click(dialItem('more'))
    expect(container.querySelector('.dial-wrap').className).not.toContain('is-open')
    expect(container.querySelector('.corner-nav-more').className).toContain('is-visible')
    const items = [...container.querySelectorAll('[role="menuitem"]')]
    expect(items.length).toBeGreaterThan(0)
    act(() => items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    expect(container.querySelector('.corner-nav-more').className).not.toContain('is-visible')
    expect(container.querySelector('.dial-wrap').className).not.toContain('is-open')
  })

  it('tocar fora fecha sem navegar', () => {
    render()
    click(toggle())
    click(container.querySelector('.dial-backdrop'))
    expect(container.querySelector('.dial-wrap').className).not.toContain('is-open')
    expect(container.querySelector('output').textContent).toBe('/home')
  })

  it('aparece em todas as telas do cliente, reabrindo na área atual com item ativo', () => {
    // Contextual: tela de submenu abre já nos submenus da área (com Voltar);
    // tela sem área (execução) abre no menu principal.
    for (const [path, active] of [['/progress', 'progress-main'], ['/progress/weight', 'progress-weight'],
      ['/plan', 'plan-main'], ['/library', 'plan-library'],
      ['/settings', 'account-settings'], ['/account', 'account-main'], ['/community', 'community-feed'],
      ['/student/professionals', 'plan-professionals'], ['/workout', 'start']]) {
      act(() => root.unmount())
      root = createRoot(container)
      render(path)
      expect(toggle(), path).not.toBeNull()
      click(toggle())
      expect(dialItem(active)?.getAttribute('aria-current'), path).toBe('page')
      if (path !== '/workout') expect(container.querySelector('.dial-center--back'), path).not.toBeNull()
    }
  })

  it('Voltar leva ao menu principal e reabrir volta para a área da tela', () => {
    render('/progress/weight')
    click(toggle())
    expect(dialItem('progress-weight')?.getAttribute('aria-current')).toBe('page')
    click(container.querySelector('.dial-center--back'))
    expect(dialItem('progress')).not.toBeNull()
    click(toggle())
    click(toggle())
    expect(dialItem('progress-weight')?.getAttribute('aria-current')).toBe('page')
  })

  it('preferência Menu em barra volta à barra inferior em todas as telas', () => {
    mocks.state.S.menuStyle = 'bar'
    render('/home')
    expect(toggle()).toBeNull()
    expect(container.querySelector('#tabbar').className).not.toContain('is-dial')
    expect(container.querySelector('.corner-nav-main')).not.toBeNull()
    act(() => root.unmount())
    root = createRoot(container)
    render('/progress')
    expect(toggle()).toBeNull()
    expect(container.querySelector('.corner-nav-main')).not.toBeNull()
  })

  it('no desktop mantém a barra flutuante', () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1280)
    render('/home')
    expect(toggle()).toBeNull()
    expect(container.querySelector('.corner-nav-main')).not.toBeNull()
  })
})
