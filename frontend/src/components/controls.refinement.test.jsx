// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Button, Row, Switch, SearchField, ActionMenu } from './ui.jsx'

let root, host
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove() })

it('starts a pointer write immediately and keeps its lock until it settles', async () => {
  let resolve
  const pending = new Promise(yes => { resolve = yes })
  const calls = []
  act(() => root.render(<Button onAction={() => { calls.push('write'); return pending }} onSuccess={value => calls.push(value)}>Save</Button>))
  act(() => {
    const button = host.querySelector('button')
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
  })
  expect(calls).toEqual(['write'])
  expect(host.querySelector('button').disabled).toBe(true)
  await act(async () => { resolve('saved'); await pending; await Promise.resolve() })
  expect(calls).toEqual(['write', 'saved'])
  expect(host.querySelector('button').disabled).toBe(false)
})

it('does not nest a switch inside a row activation button', () => {
  const open = vi.fn(), toggle = vi.fn()
  act(() => root.render(<Row title="Notifications" onClick={open}><Switch checked={false} onChange={toggle} /></Row>))
  const control = host.querySelector('[role="switch"]')
  expect(control.parentElement.closest('button')).toBeNull()
  act(() => control.click())
  expect(toggle).toHaveBeenCalledExactlyOnceWith(true)
  expect(open).not.toHaveBeenCalled()
})

it('provides search keyboard semantics and an accessible clear action', () => {
  const clear = vi.fn()
  act(() => root.render(<SearchField value="squat" aria-label="Exercise search" onChange={() => {}} onClear={clear} />))
  expect(host.querySelector('input').type).toBe('search')
  expect(host.querySelector('input').getAttribute('aria-label')).toBe('Exercise search')
  act(() => host.querySelector('button').click())
  expect(clear).toHaveBeenCalledOnce()
})


it('opens one anchored menu, moves focus with arrows and returns focus on Escape', async () => {
  const media = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false })
  const action = vi.fn()
  act(() => root.render(<ActionMenu label="Options" items={[{ id: 'edit', label: 'Edit', onSelect: action }, { id: 'remove', label: 'Remove', danger: true, onSelect: action }]} />))
  const trigger = host.querySelector('button')
  act(() => trigger.click())
  const menu = document.querySelector('[role="menu"]')
  expect(menu).not.toBeNull()
  expect(document.activeElement.textContent).toBe('Edit')
  act(() => menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })))
  expect(document.activeElement.textContent).toBe('Remove')
  act(() => menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
  expect(document.querySelector('[role="menu"]')).toBeNull()
  expect(document.activeElement).toBe(trigger)
  expect(action).not.toHaveBeenCalled()
  media.mockRestore()
})
