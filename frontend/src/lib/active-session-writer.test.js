import { expect, it, vi } from 'vitest'
import { canWriteActiveSession, connectActiveSessionWriter, guardActiveSessionWrite } from './active-session-writer.js'
const key = 'gym_state_v1'
const original = () => ({ active: { id: 's', start: 1, durationMs: 1000, entries: [{ id: 'bench', sets: [{ done: false }] }] }, deviceTimer: { timerId: 't', revision: 1 } })
it('audit: follower rejects session and preference writes that could overwrite the canonical session', () => {
  const writer = connectActiveSessionWriter({ scope: key, locks: { request: () => new Promise(() => {}) }, changed: vi.fn() })
  const previous = original(), disk = original(); disk.active.durationMs = 5000; disk.deviceTimer.revision = 2
  const storage = { getItem: () => JSON.stringify(disk) }
  expect(canWriteActiveSession(key)).toBe(false)
  expect(guardActiveSessionWrite(previous, { ...previous, active: null }, key, storage)).toBeNull()
  const next = guardActiveSessionWrite(previous, { ...previous, sound: false }, key, storage)
  expect(next).toBeNull(); expect(storage.getItem()).toBe(JSON.stringify(disk))
  writer.dispose()
})
it('audit: even an owner rejects stale whole-session writes and timer resurrection', () => {
  const writer = connectActiveSessionWriter({ scope: key, native: true, changed: vi.fn() })
  const previous = original(), disk = original(), next = original(); next.active.entries[0].sets[0].done = true
  const storage = { getItem: () => JSON.stringify(disk) }
  expect(guardActiveSessionWrite(previous, next, key, storage)).toEqual(next)
  disk.active = null; disk.deviceTimer = null
  expect(guardActiveSessionWrite(previous, next, key, storage)).toBeNull()
  writer.dispose(); expect(canWriteActiveSession(key)).toBe(false)
})
it('audit: ownership is granted by the held lock and released on disposal', async () => {
  let enter; const changed = vi.fn()
  const locks = { request: (_name, _options, callback) => new Promise(resolve => { enter = () => resolve(callback({ name: key })) }) }
  const writer = connectActiveSessionWriter({ scope: key, locks, changed })
  expect(canWriteActiveSession(key)).toBe(false)
  enter(); await Promise.resolve(); expect(canWriteActiveSession(key)).toBe(true)
  writer.dispose(); await Promise.resolve(); expect(canWriteActiveSession(key)).toBe(false)
})

it('audit: owner rejects a whole-cache write after any persisted domain changed', () => {
 const writer=connectActiveSessionWriter({scope:key,native:true,changed:vi.fn()})
 const previous={...original(),workouts:[],routines:[],trainingCycles:[],trainingCheckIns:{},bodyweight:[],_pendingSync:{}}
 for(const patch of [{workouts:[{id:'completed-a',d:'2026-12-01'}]},{routines:[{id:'routine-a',name:'A',ex:[]}]},{trainingCheckIns:{a:{version:1,status:'dismissed',dismissedAt:'2026-12-01T12:00:00Z'}}},{bodyweight:[{id:'body-a',d:'2026-12-01',w:80}]},{_pendingSync:{plan:true}},{theme:'light'}]) {
  const disk={...previous,...patch}
  expect(guardActiveSessionWrite(previous,{...previous,sound:false},key,{getItem:()=>JSON.stringify(disk)})).toBeNull()
 }
 writer.dispose()
})
it('audit: reconciliation completes before the new owner can write', () => {
 const order=[]
 const writer=connectActiveSessionWriter({scope:key,native:true,prepare:()=>{expect(canWriteActiveSession(key)).toBe(false);order.push('hydrate');return true},changed:owner=>{if(owner)order.push('writable')}})
 expect(order).toEqual(['hydrate','writable'])
 writer.dispose()
})
