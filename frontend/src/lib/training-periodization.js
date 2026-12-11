import { EXIDX } from './exercises.js'
import { metricRowsForEntry, isBw } from './history.js'
import { modeForEntry } from './workout-model.js'
export * from './training-periodization-core.js'
import { buildCycleTimeline, normalizeTrainingCycle } from './training-periodization-core.js'
import { completedWeeklyHistory, weeklyWorkoutMetrics, workoutCalendarDate } from './weekly-progress-core.js'
import { compareTraining } from './training-comparison.js'
import { buildWeeklyCheckinSummary } from './training-checkin.js'
import { buildWeeklyPerformance } from './weekly-progress-performance.js'
import { addCalendarDays } from './weekly-progress-calendar.js'
function review(cycle,blocks,workouts,coverage={}) {
 const c=normalizeTrainingCycle(cycle),ids=new Set(blocks.map(b=>b.id)),records=completedWeeklyHistory(workouts,new Date(),c.timeZone).filter(w=>w.periodization?.cycleId===c.id&&ids.has(w.periodization.blockId))
 const metrics={workouts:records.length,completedSets:0,durationSeconds:null,activeDays:new Set(records.map(w=>workoutCalendarDate(w,c.timeZone))).size},planning={adjustedSets:0,actualSets:0,completion:null},actualLoad={}
 for(const w of records){const m=weeklyWorkoutMetrics(w);metrics.completedSets+=m.completedSets;if(m.durationSeconds!=null)metrics.durationSeconds=(metrics.durationSeconds||0)+m.durationSeconds;const comparison=compareTraining(w);if(comparison.hasAdjusted&&comparison.summary.adjustedSets>0){planning.adjustedSets+=comparison.summary.adjustedSets;planning.actualSets+=comparison.summary.actualSets}for(const [muscle,load]of Object.entries(comparison.loads.actual||{}))actualLoad[muscle]=(actualLoad[muscle]||0)+load}
 if(planning.adjustedSets)planning.completion=planning.actualSets/planning.adjustedSets*100
 const scheduledDates=new Set()
 for(const b of blocks)for(let d=b.start;d<b.end;d=addCalendarDays(d,1)){if(c.pauses.some(p=>d>=p.start&&(!p.end||d<p.end)))continue;const override=coverage.dayPlanScopes?.[d]===`${c.id}:${b.id}`?coverage.dayPlan?.[d]:undefined;const id=override==='rest'?null:override||b.plan.week?.[new Date(`${d}T12:00:00Z`).getUTCDay()];if(id)scheduledDates.add(d)}
 const scheduled=scheduledDates.size,adherent=new Set(records.map(w=>w.periodization?.plannedDate).filter(d=>scheduledDates.has(d))).size
 const weeks=blocks.reduce((sum,b)=>sum+b.weeks,0),finished=blocks.every(b=>b.end<=new Date().toLocaleDateString('en-CA',{timeZone:c.timeZone}))
 const progressionSuggestions=buildProgressionSuggestions(blocks,records,coverage.exerciseCatalog)
 return {metrics,planning,progressionSuggestions,adherence:coverage.complete&&finished&&scheduled?{scheduled,completed:adherent,percentage:adherent/scheduled*100}:null,muscles:{actualLoad,levels:{}},performance:blocks.length?buildWeeklyPerformance({workouts:workouts.filter(w=>records.some(r=>r.id===w.id)||workoutCalendarDate(w,c.timeZone)<blocks[0].start),periodStart:blocks[0].start,periodEnd:blocks.at(-1).end,timeZone:c.timeZone,historyComplete:coverage.complete===true,canComparePeriods:coverage.complete===true}):{improvements:[],personalRecords:[]},checkins:buildWeeklyCheckinSummary(records.map(w=>({...w,checkIn:w.checkIn||w.checkin}))),weeks,coverage:{complete:coverage.complete===true}}
}
export function buildCycleReview(cycle,workouts=[],coverage={}){return review(cycle,buildCycleTimeline(cycle),workouts,coverage)}
export function buildBlockReview(block,workouts=[],coverage={}){return block?review(block.cycle,[block],workouts,coverage):{metrics:{},planning:{},checkins:{answeredWorkouts:0,reasons:[]},performance:{improvements:[],personalRecords:[]},coverage:{complete:false}}}

export function buildProgressionSuggestions(blocks,workouts,catalog=EXIDX) {
 const result=[]
 // A reported discomfort suppresses suggestions; missing effort is never inferred.
 if(workouts.slice(-5).some(w=>(w.checkIn||w.checkin)?.reasons?.includes('pain_or_discomfort')))return result
 for(const block of blocks){const p=block.progression;if(!['reps','load'].includes(p?.mode)||!p.repsMax)continue
  for(const routine of block.plan.routines||[])for(const cfg of routine.ex||[]){
   const exercise=catalog instanceof Map?catalog.get(cfg.id):catalog[cfg.id]
   if(isBw(cfg)||cfg.assisted||exercise?.eq==='body weight'||exercise?.mode==='time'||exercise?.bp==='cardio'||exercise?.assisted||/assist/i.test(String(exercise?.eq||'')))continue
   const sessions=workouts.filter(w=>w.periodization?.blockId===block.id).flatMap(w=>{
    const entries=w.entries.filter(e=>e.id===cfg.id&&modeForEntry(e)==='reps'&&!!e.target?.side===!!cfg.side)
    if(entries.length!==1)return []
    const rows=metricRowsForEntry(entries[0],'reps')
    return [{rows,date:workoutCalendarDate(w,block.cycle?.timeZone),id:w.id}]
   }).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2)
   if(sessions.length===2&&sessions.every(session=>session.rows.length&&session.rows.every(row=>Number.isFinite(row.w)&&row.w>0&&row.r>=p.repsMax))&&sessions[0].rows.every(row=>row.w===sessions[0].rows[0].w)&&sessions[1].rows.every(row=>row.w===sessions[0].rows[0].w)){const currentLoad=sessions[0].rows[0].w,increment=p.increment,unit=p.unit||'kg';result.push({exerciseId:cfg.id,routineId:routine.id,blockId:block.id,requiresConfirmation:true,repsMin:p.repsMin,repsMax:p.repsMax,...(p.mode==='load'&&Number.isFinite(increment)&&increment>0?{currentLoad,increment,unit,suggestedLoad:Math.round((unit==='percent'?currentLoad*(1+increment/100):currentLoad+increment)*1000)/1000}:{})})}
  }
 }
 return result
}

// Detach only new personal/template copies; never normalize historical payloads this way.
export function copyCyclePlan(source,{retainReferences=false}={}){
 const plan=structuredClone({routines:source.routines||[],week:source.week||{},...(source.rest?{rest:true}:{}),...(retainReferences?{programVersionId:source.programVersionId,programAssignmentId:source.programAssignmentId}:{})})
 if(retainReferences)return plan
 plan.routines=plan.routines.map(routine=>{const copy={...routine};for(const key of ['assigned','assignedDayKey','assignmentId','programVersionId','programAssignmentId','professionalId','relationshipId'])delete copy[key];return copy})
 return plan
}
