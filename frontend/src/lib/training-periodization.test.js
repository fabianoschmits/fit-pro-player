import { describe, it, expect } from 'vitest'
import { normalizeTrainingCycle, buildCycleTimeline, getCycleProgress, resolvePeriodizedPlan, validateTrainingCycle, validateCycleChange } from './training-periodization-core.js'
const cycle = extra => normalizeTrainingCycle({id:'cycle',versionId:'v1',name:'Cycle',startDate:'2026-12-30',timeZone:'America/Sao_Paulo',status:'active',confirmed:true,blocks:[{id:'a',name:'A',weeks:1,plan:{routines:[{id:'r',name:'Frozen',ex:[{id:'bench',sets:2}]}],week:{3:'r'}}},{id:'b',name:'B',weeks:1,plan:{routines:[],week:{},rest:true}}],...extra})
describe('periodized calendar and prescription',()=>{
 it('uses seven calendar days across year boundaries',()=>{const rows=buildCycleTimeline(cycle());expect(rows[0].end).toBe('2027-01-06');expect(rows[1].lastDate).toBe('2027-01-12')})
 it('resolves inclusive start and exclusive end',()=>{expect(getCycleProgress(cycle(),'2026-12-30').cycleWeek).toBe(1);expect(getCycleProgress(cycle(),'2027-01-06').block.id).toBe('b');expect(resolvePeriodizedPlan({trainingCycles:[cycle()]},'2027-01-13')).toBeNull()})
 it.each(['draft','paused','cancelled','completed'])('does not apply %s cycles',status=>expect(resolvePeriodizedPlan({trainingCycles:[cycle({status})]},'2026-12-30')).toBeNull())
 it('preserves fallback and requires confirmed scheduling',()=>{expect(resolvePeriodizedPlan({},'2026-12-30')).toBeNull();expect(resolvePeriodizedPlan({trainingCycles:[cycle({status:'scheduled',confirmed:false})]},'2026-12-30')).toBeNull();expect(resolvePeriodizedPlan({trainingCycles:[cycle({status:'scheduled',confirmed:true})]},'2026-12-30').routine.id).toBe('r')})
 it('ignores old overrides and honors scoped rest',()=>{const state={trainingCycles:[cycle()],dayPlan:{'2026-12-30':'rest'}};expect(resolvePeriodizedPlan(state,'2026-12-30').routine.id).toBe('r');state.dayPlanScopes={'2026-12-30':'cycle:a'};expect(resolvePeriodizedPlan(state,'2026-12-30').routine).toBeNull()})
 it('returns an independent frozen deload prescription',()=>{const c=cycle();const result=resolvePeriodizedPlan({trainingCycles:[c]},'2026-12-30');result.routine.ex[0].sets=99;expect(c.blocks[0].plan.routines[0].ex[0].sets).toBe(2);expect(validateCycleChange(c,{...c,blocks:[{...c.blocks[0],name:'Changed'},c.blocks[1]]},new Date('2026-12-31')).valid).toBe(false)})
 it('keeps elapsed and training completion distinct',()=>{const p=getCycleProgress(cycle(),'2027-01-06');expect(p.temporalPercent).toBe(50);expect(p).not.toHaveProperty('adherence')})
 it('shifts only subsequent dates for a recorded pause',()=>{const c=cycle({pauses:[{start:'2027-01-02',end:'2027-01-04'}]});expect(buildCycleTimeline(c)[0].start).toBe('2026-12-30');expect(buildCycleTimeline(c)[1].start).toBe('2027-01-08')})
 it('rejects invalid durations and missing published prescriptions',()=>{expect(validateTrainingCycle(cycle({blocks:[{id:'a',weeks:0}]})).valid).toBe(false)})
})
import { buildCompletedWorkout } from './finish-workout.js'
import { projectPersistedState, projectSessionRecovery } from './persisted-state.js'
import { createTrainingComparison, confirmTrainingComparison, compareTraining } from './training-comparison.js'
import { buildCycleReview, buildProgressionSuggestions } from './training-periodization.js'
import { buildProfessionalInsights } from './professional-insights.js'
it('preserves metadata through persistence recovery Flex and completion',()=>{
 const metadata=resolvePeriodizedPlan({trainingCycles:[cycle()]},'2026-12-30').metadata
 const entries=[{id:'0025',sets:[{done:true,w:20,r:10},{done:true,w:20,r:10}]}]
 const active={id:'workout',d:'2026-12-30',entries,periodization:metadata,comparison:createTrainingComparison(entries)}
 active.comparison=confirmTrainingComparison(active)
 const saved=projectPersistedState({active,workouts:[buildCompletedWorkout(active)]})
 expect(saved.active.periodization).toEqual(metadata);expect(saved.workouts[0].periodization).toEqual(metadata)
 expect(projectSessionRecovery({session:{prescriptionSnapshot:{periodization:metadata}}}).session.prescriptionSnapshot.periodization).toEqual(metadata)
 expect(compareTraining(saved.workouts[0]).summary.percent).toBe(100)
})
it('reviews deduplicated actuals without inventing partial adherence',()=>{
 const c=cycle({startDate:'2026-10-01'}),workout={id:'done',d:'2026-10-02',periodization:{cycleId:'cycle',blockId:'a'},entries:[{id:'0025',sets:[{done:true,w:20,r:10}]}]}
 const result=buildCycleReview(c,[workout,workout],{complete:false})
 expect(result.metrics.workouts).toBe(1);expect(result.metrics.completedSets).toBe(1);expect(result.adherence).toBeNull();expect(result.performance.personalRecords).toEqual([]);expect(result.performance.exerciseMetrics[0].volume).toBe(200)
})
it('does not call confirmed recovery an absence of professional training',()=>{
 const coverage={complete:true,status:'authorized-professional-complete',scope:'authorized-professional-executions',start:'2026-10-01',end:'2026-11-26',timeZone:'America/Sao_Paulo',periodization:{timeZone:'America/Sao_Paulo',days:Array.from({length:7},(_,i)=>({date:`2026-11-${18+i}`,planned:0}))}}
 const result=buildProfessionalInsights({student:{id:'s',relationshipId:'r',relationshipCreatedAt:'2026-10-01',activePlan:true},workouts:[{id:'old',d:'2026-11-10',entries:[]}],coverage,now:new Date('2026-11-25T15:00:00Z'),timeZone:'America/Sao_Paulo'})
 expect(result.some(x=>x.type==='no_recent_workouts')).toBe(false)
})

it('suggests review only from repeated comparable work and suppresses discomfort',()=>{
 const blocks=buildCycleTimeline(cycle());blocks[0].progression={mode:'reps',repsMin:8,repsMax:12}
 const workouts=['a','b'].map(id=>({id,d:'2026-12-30',periodization:{blockId:'a'},entries:[{id:'bench',target:{},sets:[{done:true,w:20,r:12}]}]}))
 expect(buildProgressionSuggestions(blocks,workouts)).toHaveLength(1)
 workouts[1].checkIn={reasons:['pain_or_discomfort']}
 expect(buildProgressionSuggestions(blocks,workouts)).toEqual([])
})
