// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ insights: vi.fn() }))
vi.mock('../lib/use-professional-insights.js', () => ({ useProfessionalInsights: () => mocks.insights() }))
import ProfessionalInsights from './ProfessionalInsights.jsx'
let root, container
const alert = { episodeKey: 'a1', studentId: 's1', student: { displayName: 'Ana', avatarRef: null }, status: 'new', priority: 'attention', type: 'no_recent_workouts', titleKey: 'No recent workouts recorded', suggestedAction: 'View student history', evidence: { count: 2, workoutIds: [] }, workouts: [], window: { start: '2026-12-01', end: '2026-12-08' }, scope: 'authorized-professional-executions', timeZone: 'America/Sao_Paulo' }
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  mocks.insights.mockReturnValue({ data: { items: [{ student: { displayName: 'Ana' } }], total: 25, hasMore: true }, alerts: [alert], error: false, online: true, loading: false, refresh: vi.fn(), save: vi.fn() })
  container = document.createElement('div'); root = createRoot(container)
})
afterEach(async () => { await act(async () => root.unmount()) })
const render = entry => act(async () => root.render(<MemoryRouter initialEntries={[entry || '/professional/insights']}><Routes><Route path="/professional/insights" element={<ProfessionalInsights />} /></Routes></MemoryRouter>))

it('states honest coverage: metrics and search only cover loaded students', async () => {
  await render()
  expect(container.querySelector('h1').textContent).toBe('Acompanhamento')
  expect(container.textContent).toContain('Alunos analisados')
  expect(container.textContent).not.toContain('Alunos ativos')
  const coverage = container.querySelector('.professional-insights-coverage')
  expect(coverage.textContent).toContain('1 / 25')
  expect(coverage.textContent).toContain('busca e os filtros consideram apenas os alunos carregados')
  expect(container.textContent).toContain('Carregar mais alunos')
})

it('names the filtered student and offers to see everyone again', async () => {
  await render('/professional/insights?listStudent=s1')
  expect(container.querySelector('.professional-insights-scope').textContent).toContain('Alertas de Ana')
  expect(container.querySelector('.professional-insights-scope').textContent).toContain('Ver todos os alunos')
})

it('opens an alert detail with a way back to the student summary', async () => {
  await render('/professional/insights?alert=a1&student=s1')
  expect(container.querySelector('h1').textContent).toBe('Detalhes do alerta')
  const studentLink = [...container.querySelectorAll('a')].find(link => link.textContent === 'Ver aluno')
  expect(studentLink.getAttribute('href')).toContain('/professional/students/s1?section=summary')
})
