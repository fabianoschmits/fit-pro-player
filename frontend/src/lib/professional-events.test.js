import { describe, expect, it } from 'vitest'
import { enqueueProfessionalEvent, flushProfessionalEvents } from './professional-events.js'

function localStore(accountId = '11111111-1111-4111-8111-111111111111') {
  let scope = { userId: accountId }
  let state = { pendingProfessionalEvents: [] }
  return { getState: () => ({ S: state, getActiveLocalScope: () => scope, update: mut => { const copy = structuredClone(state); mut(copy); state = copy } }), restore: value => { state = value }, switch: id => { scope = { userId: id }; state = { pendingProfessionalEvents: [] } } }
}
describe('durable professional outbox', () => {
  it('retains offline events, rehydrates them and replays start before completion with full payload', async () => {
    const store = localStore()
    store.getState().update(s => { enqueueProfessionalEvent(s, { accountId: '11111111-1111-4111-8111-111111111111', type: 'start', executionId: 'e', assignmentId: '22222222-2222-4222-8222-222222222222', dayKey: 'monday', payload: { prescription: [{ weight: 40 }] } }); enqueueProfessionalEvent(s, { accountId: '11111111-1111-4111-8111-111111111111', type: 'complete', executionId: 'e', payload: { entries: [{ sets: [{ done: true, w: 35 }] }] } }) })
    const offline = { rpc: async () => ({ error: new Error('offline') }) }
    await flushProfessionalEvents({ store, client: offline, userId: '11111111-1111-4111-8111-111111111111' })
    expect(store.getState().S.pendingProfessionalEvents).toHaveLength(2)
    store.restore(JSON.parse(JSON.stringify(store.getState().S)))
    const calls = []
    await flushProfessionalEvents({ store, client: { rpc: async (name, args) => { calls.push([name, args]); return { data: { id: 'e' } } } }, userId: '11111111-1111-4111-8111-111111111111' })
    expect(calls.map(([name]) => name)).toEqual(['start_workout_execution', 'complete_workout_execution'])
    expect(calls[1][1].p_payload.entries[0].sets[0].w).toBe(35)
    expect(store.getState().S.pendingProfessionalEvents).toEqual([])
  })
  it('does not remove another account events when an in-flight response arrives', async () => {
    const store = localStore('22222222-2222-4222-8222-222222222222'); store.getState().update(s => enqueueProfessionalEvent(s, { accountId: '22222222-2222-4222-8222-222222222222', type: 'abandon', executionId: 'e' }))
    let resolve
    const request = flushProfessionalEvents({ store, client: { rpc: () => new Promise(done => { resolve = done }) }, userId: '22222222-2222-4222-8222-222222222222' })
    await Promise.resolve()
    store.switch('33333333-3333-4333-8333-333333333333'); store.getState().update(s => enqueueProfessionalEvent(s, { accountId: '33333333-3333-4333-8333-333333333333', type: 'start', executionId: 'b-session' }))
    resolve({ data: { id: 'e' } }); await request
    expect(store.getState().S.pendingProfessionalEvents[0].executionId).toBe('b-session')
  })
  it('deduplicates replayed local lifecycle events and refuses a mismatched authenticated scope', async () => {
    const store = localStore('22222222-2222-4222-8222-222222222222'); const event = { accountId: '22222222-2222-4222-8222-222222222222', type: 'start', executionId: 'e' }
    store.getState().update(s => { enqueueProfessionalEvent(s, event); enqueueProfessionalEvent(s, event) })
    expect(store.getState().S.pendingProfessionalEvents).toHaveLength(1)
    let requests = 0
    await flushProfessionalEvents({ store, userId: '33333333-3333-4333-8333-333333333333', client: { rpc: async () => { requests++; return {} } } })
    expect(requests).toBe(0)
  })
  it('retains a revoked execution visibly without blocking unrelated queued sessions', async () => {
    const store = localStore(); store.getState().update(s => { enqueueProfessionalEvent(s, { accountId: '11111111-1111-4111-8111-111111111111', type: 'complete', executionId: 'revoked' }); enqueueProfessionalEvent(s, { accountId: '11111111-1111-4111-8111-111111111111', type: 'start', executionId: 'active' }) })
    await flushProfessionalEvents({ store, userId: '11111111-1111-4111-8111-111111111111', client: { rpc: async (_name, args) => args.p_execution_id === 'revoked' ? { error: { code: '42501' } } : { data: { id: 'active' } } } })
    expect(store.getState().S.pendingProfessionalEvents).toEqual([expect.objectContaining({ executionId: 'revoked', blocked: true, lastError: '42501' })])
  })
  it('lets the new account flush while the old account response is still pending', async () => {
    const store = localStore('22222222-2222-4222-8222-222222222222'); store.getState().update(s => enqueueProfessionalEvent(s, { accountId: '22222222-2222-4222-8222-222222222222', type: 'start', executionId: 'a-session' }))
    let resolve
    const old = flushProfessionalEvents({ store, userId: '22222222-2222-4222-8222-222222222222', client: { rpc: () => new Promise(done => { resolve = done }) } })
    store.switch('33333333-3333-4333-8333-333333333333'); store.getState().update(s => enqueueProfessionalEvent(s, { accountId: '33333333-3333-4333-8333-333333333333', type: 'start', executionId: 'b-session' }))
    await flushProfessionalEvents({ store, userId: '33333333-3333-4333-8333-333333333333', client: { rpc: async () => ({ data: { id: 'b-session' } }) } })
    expect(store.getState().S.pendingProfessionalEvents).toEqual([])
    resolve({ data: { id: 'a-session' } }); await old
  })
})

it('audit: a refused local acknowledgement never resends the same professional event in a loop', async()=>{
 const S={pendingProfessionalEvents:[{id:'e:start',accountId:'11111111-1111-4111-8111-111111111111',type:'start',executionId:'e',payload:{}}]},scope={userId:'11111111-1111-4111-8111-111111111111'}
 let requests=0
 const store={getState:()=>({S,getActiveLocalScope:()=>scope,update:()=>false})}
 await flushProfessionalEvents({store,userId:'11111111-1111-4111-8111-111111111111',client:{rpc:async()=>{if(++requests>1)throw new Error('stop unsafe retry');return {data:{id:'e'}}}}})
 expect(requests).toBe(1);expect(S.pendingProfessionalEvents).toHaveLength(1)
})
