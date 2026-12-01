import { it, expect } from 'vitest'
import { normalizeTrainingCycle, validateCycleChange, buildCycleTimeline, getCycleProgress, resolveCycleForDate, resolvePeriodizedPlan, getEffectiveCycleState, cyclePeriodsOverlap } from './training-periodization-core.js'
import { buildProgressionSuggestions } from './training-periodization.js'
const make = extra => normalizeTrainingCycle({id:'cycle',versionId:'v1',name:'Cycle',startDate:'2026-12-30',timeZone:'America/Sao_Paulo',status:'scheduled',confirmed:true,blocks:[{id:'a',name:'A',weeks:1,plan:{routines:[{id:'r',ex:[{id:'bench',sets:2,weight:20,reps:12}]}],week:{3:'r'}},progression:{mode:'manual'}},{id:'b',name:'B',weeks:1,plan:{routines:[],week:{},rest:true},progression:{mode:'manual'}}],...extra})
it('locks started scheduled blocks and calendar but permits future edits and pausing',()=>{
 const c=make(),now=new Date('2026-12-31T12:00:00Z')
 expect(validateCycleChange(c,{...c,blocks:[{...c.blocks[0],name:'changed'},c.blocks[1]]},now).valid).toBe(false)
 expect(validateCycleChange(c,{...c,startDate:'2027-01-01'},now).valid).toBe(false)
 expect(validateCycleChange(c,{...c,status:'draft'},now).valid).toBe(false)
 expect(validateCycleChange(c,{...c,blocks:[c.blocks[0],{...c.blocks[1],name:'future'}]},now).valid).toBe(true)
 expect(validateCycleChange(c,{...c,status:'paused',pauses:[{start:'2026-12-31',end:null}]},now).valid).toBe(true)
 expect(getEffectiveCycleState(c,now)).toBe('active')
})
it('keeps unaccepted professional schedules inactive after their start',()=>{
 const c=make({confirmed:false})
 expect(resolveCycleForDate([c],'2027-01-02')).toBeNull()
 expect(resolveCycleForDate([{...c,status:'active'}],'2027-01-02')).toBeNull()
 expect(getEffectiveCycleState(c,'2027-01-02')).toBe('scheduled')
 expect(validateCycleChange(c,{...c,startDate:'2027-01-05'},new Date('2027-01-02T12:00:00Z')).valid).toBe(true)
})
it('ends the period without claiming completion and allows consecutive cycles',()=>{
 const c=make({status:'active'}),next=make({id:'next',startDate:'2027-01-13'})
 expect(getEffectiveCycleState(c,'2027-01-12')).toBe('active')
 expect(getEffectiveCycleState(c,'2027-01-13')).toBe('ended')
 expect(c.status).toBe('active');expect(cyclePeriodsOverlap(c,next)).toBe(false)
 expect(cyclePeriodsOverlap(c,{...next,startDate:'2027-01-12'})).toBe(true)
 expect(resolveCycleForDate([c,next],'2027-01-13').id).toBe('next')
})
it('uses half-open pause boundaries for timeline, progress and resolution',()=>{
 for(const [start,end,aEnd,bStart] of [['2026-12-30','2027-01-02','2027-01-09','2027-01-09'],['2027-01-05','2027-01-08','2027-01-09','2027-01-09'],['2027-01-06','2027-01-09','2027-01-06','2027-01-09']]){
  const c=make({pauses:[{start,end}]}),rows=buildCycleTimeline(c)
  expect(rows[0].end).toBe(aEnd);expect(rows[1].start).toBe(bStart)
  expect(resolveCycleForDate([c],start)).toBeNull()
  expect(getCycleProgress(c,bStart).block.id).toBe('b');expect(getCycleProgress(c,bStart).blockWeek).toBe(1)
 }
 const c=make({status:'paused',pauses:[{start:'2027-01-06',end:null}]})
 expect(validateCycleChange(c,{...c,blocks:[c.blocks[0],{...c.blocks[1],name:'not started'}]},new Date('2027-01-08T12:00:00Z')).valid).toBe(true)
 const alreadyStarted={...c,startedBlockIds:['b']}
 expect(validateCycleChange(alreadyStarted,{...alreadyStarted,blocks:[c.blocks[0],{...c.blocks[1],name:'retroactive'}]},new Date('2027-01-08T12:00:00Z')).valid).toBe(false)
})
it('uses the frozen zone at midnight and preserves prescriptions',()=>{
 const c=make()
 expect(getEffectiveCycleState(c,new Date('2026-12-30T01:00:00Z'))).toBe('scheduled')
 expect(validateCycleChange(c,{...c,timeZone:'Asia/Tokyo'},new Date('2026-12-30T04:00:00Z')).valid).toBe(false)
 expect(resolvePeriodizedPlan({trainingCycles:[c]},'2026-12-30').routine.ex[0].weight).toBe(20)
})
it('includes configured load increments in suggestions without applying them',()=>{
 const c=make(),blocks=buildCycleTimeline(c),workouts=['a','b'].map(id=>({id,d:'2026-12-30',periodization:{blockId:'a'},entries:[{id:'bench',target:{},sets:[{done:true,w:20,r:12}]}]}))
 for(const [unit,increment,expected] of [['kg',2,22],['percent',2.5,20.5]]){
  blocks[0].progression={mode:'load',repsMin:8,repsMax:12,unit,increment}
  expect(buildProgressionSuggestions(blocks,workouts)[0]).toMatchObject({requiresConfirmation:true,suggestedLoad:expected,currentLoad:20,increment,unit})
 }
 expect(c.blocks[0].plan.routines[0].ex[0].weight).toBe(20)
})
