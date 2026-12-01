// @vitest-environment happy-dom
import  { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const state = { S: { workouts: [] }, sheets: [] }

vi.mock('../store/useStore.js', () => ({ useStore: selector => selector(state) }))
vi.mock('../lib/i18n.js', () => ({ t: value => value, dateLocale: () => 'pt-BR' }))
vi.mock('../components/AppHeader.jsx', () => ({ default: ({ title, backTo }) => <header data-back-to={backTo}>{title}</header> }))
vi.mock('../store/useUI.js',()=>({useUI:Object.assign(selector=>selector(state),{getState:()=>state})}))
vi.mock('../sheets.jsx', () => ({ WorkoutRow: () => null, workoutDetailSheet: vi.fn(()=>{state.sheets=[{id:'selected-workout'}];return {id:'selected-workout'}}) }))

import History from './History.jsx'
import { workoutDetailSheet } from '../sheets.jsx'
function Location(){return <output>{useLocation().search}</output>}

let container
let root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  state.sheets=[]
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
})

it('renders the empty history state before any workout is recorded', async () => {
  await act(async () => root.render(<MemoryRouter><History /></MemoryRouter>))
  expect(container.textContent).toContain('No workouts yet.')
  expect(container.querySelector('svg')).not.toBeNull()
})

it('returns from history to the canonical progress destination', async () => {
  await act(async () => root.render(<MemoryRouter><History /></MemoryRouter>))
  expect(container.querySelector('header').dataset.backTo).toBe('/progress')
})

it('opens the exact requested workout and removes only its query on close', async()=>{
  vi.mocked(workoutDetailSheet).mockClear()
  state.S.workouts=[{id:'first',name:'A',d:'2026-11-30'},{id:'second',name:'B',d:'2026-11-30'}]
  const page=<MemoryRouter initialEntries={['/progress/history?workout=second&filter=month']}><History/><Location/></MemoryRouter>
  await act(async()=>root.render(page))
  expect(workoutDetailSheet).toHaveBeenCalledExactlyOnceWith(state.S.workouts[1])
  state.sheets=[]
  await act(async()=>root.render(<MemoryRouter initialEntries={['/progress/history?workout=second&filter=month']}><History/><Location/></MemoryRouter>))
  expect(container.querySelector('output').textContent).toBe('?filter=month')
})
it('shows an unavailable ID without opening another workout',async()=>{
  vi.mocked(workoutDetailSheet).mockClear()
  state.S.workouts=[{id:'first',name:'A',d:'2026-11-30'}]
  await act(async()=>root.render(<MemoryRouter initialEntries={['/progress/history?workout=missing']}><History/></MemoryRouter>))
  expect(workoutDetailSheet).not.toHaveBeenCalled()
  expect(container.textContent).toContain('Treino indisponível')
})
