import { projectPersistedState } from './persisted-state.js'
import { preferenceValues } from './domain-sync-state.js'
import { expect, it } from 'vitest'
import { createLiveTimerController, timerRemaining, validTimerContext } from './live-timer.js'
function fixture(){
 let now=100000,record=null,duration=0,events=[]
 const context={scopeKey:'visitor',deviceId:'device',active:{id:'session',start:90000,entries:[{id:'bench',target:{sets:2},sets:[{done:true},{done:false}]}]}}
 const timer=createLiveTimerController({context:()=>context,read:()=>record,commit:(next,ms=0)=>{record=structuredClone(next);duration+=ms;return true},now:()=>now,id:()=>String(now),effect:e=>events.push(e)})
 return {timer,context,get record(){return record},get duration(){return duration},get events(){return events},advance:ms=>{now+=ms},setRecord:r=>{record=r}}
}
it('uses deadlines after suspension and adjusts from current time rather than rendered seconds',async()=>{
 const f=fixture();await f.timer.start('rest',90);f.advance(40000)
 expect(timerRemaining(f.record,140000)).toBe(50)
 await f.timer.adjust(15);expect(timerRemaining(f.record,140000)).toBe(65)
 await f.timer.adjust(-15);expect(timerRemaining(f.record,140000)).toBe(50)
})
it('restores one valid rest without persisting ticks',async()=>{
 const f=fixture();await f.timer.start('rest',90);const saved=f.record;f.advance(30000)
 expect(await f.timer.recover()).toMatchObject({timerId:saved.timerId,phase:'running'})
 expect(f.record.revision).toBe(saved.revision)
})
it('settles expired rest and credits only its deadline once',async()=>{
 const f=fixture();await f.timer.start('rest',90);f.advance(180000)
 await f.timer.recover();await f.timer.recover();await f.timer.finish('complete')
 expect(f.duration).toBe(90000);expect(f.record.phase).toBe('finished')
 expect(f.events.filter(e=>e.type==='complete')).toHaveLength(1)
})
it('rejects foreign account, device, session and changed exercise structure',async()=>{
 const f=fixture();await f.timer.start('rest',90,{entryIdx:0,setIdx:1})
 for(const extra of [{scopeKey:'other'},{deviceId:'other'},{active:{...f.context.active,id:'other'}},{active:{...f.context.active,entries:[]}}])expect(validTimerContext(f.record,{...f.context,...extra})).toBe(false)
})
it('skip and reductions to zero credit only elapsed rest',async()=>{
 const f=fixture();await f.timer.start('rest',90);f.advance(5000);await f.timer.adjust(-100);await f.timer.finish('skip')
 expect(f.duration).toBe(5000);expect(f.record.phase).toBe('finished')
})
it('ignores stale actions after revision or timer replacement',async()=>{
 const f=fixture();await f.timer.start('rest',90);const old={timerId:f.record.timerId,revision:f.record.revision};await f.timer.adjust(15)
 await f.timer.adjust(15,old);expect(f.record.totalSeconds).toBe(105)
 f.advance(1);await f.timer.start('timed_set',45,{entryIdx:0,setIdx:1});await f.timer.finish('skip',old)
 expect(f.record.kind).toBe('timed_set');expect(f.record.phase).toBe('running')
})
it('timed recovery requires explicit duration confirmation and never auto logs a set',async()=>{
 const f=fixture();await f.timer.start('timed_set',45,{entryIdx:0,setIdx:1});f.advance(90000)
 await f.timer.recover();expect(f.record.phase).toBe('confirmation');expect(f.duration).toBe(0)
 await f.timer.confirm(20);await f.timer.confirm(20);expect(f.duration).toBe(20000)
 expect(f.events.filter(e=>e.type==='work-complete')).toHaveLength(1)
 await f.timer.recover();expect(f.record.phase).toBe('confirmation');await f.timer.confirm(20);expect(f.duration).toBe(20000)
})
it('replacement keeps work and rest mutually exclusive without double duration',async()=>{
 const f=fixture();await f.timer.start('rest',90);f.advance(10000);await f.timer.start('timed_set',45,{entryIdx:0,setIdx:1});f.advance(45000)
 await f.timer.finish('complete');await f.timer.finish('complete')
 expect(f.duration).toBe(55000);expect(f.record.kind).toBe('timed_set');expect(f.record.phase).toBe('done')
})
it('ambiguous backward clock recovers conservatively',async()=>{
 const f=fixture();await f.timer.start('rest',90);f.advance(-60000);await f.timer.recover()
 expect(f.record.phase).toBe('cancelled');expect(f.duration).toBe(0)
})
it('failed local persistence prevents completion effects and keeps the prior record',async()=>{
 let record=null,effects=0;const c={scopeKey:'visitor',deviceId:'d',active:{id:'s',start:1,entries:[]}}
 const timer=createLiveTimerController({context:()=>c,read:()=>record,commit:()=>false,effect:()=>effects++,now:()=>1000,id:()=> 't'})
 await timer.start('rest',30);expect(record).toBeNull();expect(effects).toBe(0)
})

it('keeps the device record in local projection and out of synced preferences and workouts', async () => {
  const f = fixture(); await f.timer.start('rest', 90)
  const local = projectPersistedState({ active: f.context.active, workouts: [], deviceTimer: f.record })
  expect(local.deviceTimer).toEqual(f.record)
  expect(preferenceValues(local)).not.toHaveProperty('deviceTimer')
  expect(local.active).not.toHaveProperty('deviceTimer')
})
it('serializes completion across two instances and cancels ambiguous clock changes', async () => {
  let record = null, duration = 0, now = 100000, mono = 0, queue = Promise.resolve()
  const context = { scopeKey: 'v', deviceId: 'd', active: { id: 's', start: 1, entries: [] } }
  const options = { context: () => context, read: () => record, commit: (next, ms) => { record = next; duration += ms; return true }, now: () => now,
    monotonic: () => mono, id: () => 't', lock: fn => { const result = queue.then(fn); queue = result; return result } }
  const first = createLiveTimerController(options), second = createLiveTimerController(options)
  await first.start('rest', 30); now += 30000; mono += 30000
  await Promise.all([first.finish('complete'), second.finish('complete')]); expect(duration).toBe(30000)
  await first.start('rest', 30); now += 3600000; mono += 1000
  await first.pulse(); expect(record.phase).toBe('cancelled'); expect(duration).toBe(30000)
})
