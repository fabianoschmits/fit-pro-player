import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Window } from 'happy-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppHeader } from './AppHeader.jsx'
import { bindUI, Section, SelectRow } from './ui.jsx'

const mocks = vi.hoisted(() => ({ navigate: vi.fn() }))
vi.mock('react-router-dom', () => ({ useNavigate: () => mocks.navigate }))
vi.mock('./Icon.jsx', () => ({ default: ({ name, ...props }) => React.createElement('span', { ...props, 'data-icon': name }) }))

let dom
let root
let container

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  dom = new Window()
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  mocks.navigate.mockReset()
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('collapsible sections', () => {
  it('connects each trigger to its panel and makes closed controls inaccessible', () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', callback => setTimeout(callback, 0))
    vi.stubGlobal('cancelAnimationFrame', clearTimeout)
    act(() => root.render(<><Section title="Preferências" collapsible defaultOpen={false}><button>Salvar preferência</button></Section><Section title="Notificações" collapsible><button>Salvar notificações</button></Section></>))
    const [trigger, otherTrigger] = container.querySelectorAll('.sect-toggle')
    const panel = document.getElementById(trigger.getAttribute('aria-controls'))
    expect(panel).not.toBeNull()
    expect(trigger.getAttribute('aria-controls')).not.toBe(otherTrigger.getAttribute('aria-controls'))
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(panel.hidden).toBe(true)

    act(() => trigger.click())
    act(() => vi.runOnlyPendingTimers())
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(panel.hidden).toBe(false)
    expect(panel.getAttribute('aria-hidden')).toBe('false')
    expect(panel.querySelector('button')?.textContent).toBe('Salvar preferência')

    act(() => trigger.click())
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(panel.getAttribute('aria-hidden')).toBe('true')
    expect(panel.hasAttribute('inert')).toBe(true)
    act(() => vi.runOnlyPendingTimers())
    expect(panel.hidden).toBe(true)
    expect(panel.querySelector('button')).toBeNull()
  })
})

describe('AppHeader', () => {
  it('exposes the selected picker option accessibly', () => {
    let content
    bindUI({ getState: () => ({ openSheet: render => { content = render(() => {}) } }) })
    act(() => root.render(<SelectRow title="Idioma" value="pt" options={[{value:'pt',label:'Português'},{value:'en',label:'English'}]} onChange={() => {}} />))
    act(() => container.querySelector('button').click())
    act(() => root.render(content))
    expect(container.querySelector('[aria-pressed="true"]').textContent).toContain('Português')
    expect(container.querySelector('[aria-pressed="false"]').textContent).toContain('English')
  })
  it('passes explicit return state without changing legacy navigation calls', () => {
    const backState = { homeWeek: { week: '2026-11-16', scopeKey: 'visitor' } }
    act(() => root.render(<AppHeader title="Resumo" backTo="/home" backState={backState} />))
    act(() => container.querySelector('.app-header-back').click())
    expect(mocks.navigate).toHaveBeenCalledWith('/home', { state: backState })
  })
  it('renders a contextual title and an accessible back action', () => {
    act(() => root.render(<AppHeader title="Histórico" subtitle="Treinos concluídos" backTo="/more" />))

    expect(container.querySelector('h1')?.textContent).toBe('Histórico')
    expect(container.querySelector('.app-header-back')?.getAttribute('aria-label')).toBeTruthy()
    expect(container.textContent).toContain('Treinos concluídos')

    act(() => container.querySelector('.app-header-back').click())
    expect(mocks.navigate).toHaveBeenCalledWith('/more')
  })
})
