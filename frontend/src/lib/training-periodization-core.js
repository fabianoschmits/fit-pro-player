import { addCalendarDays as add, calendarDate as dateKey, isCalendarDate, resolveWeeklyTimeZone } from './weekly-progress-calendar.js'
export const PERIODIZATION_LIMITS=Object.freeze({blocks:12,weeks:52})
const clone=v=>structuredClone(v), days=(a,b)=>Math.round((Date.parse(`${b}T12:00:00Z`)-Date.parse(`${a}T12:00:00Z`))/86400000)
export function normalizeTrainingCycle(v={}){v=v&&typeof v==='object'?v:{};return {...v,id:String(v.id||''),versionId:v.versionId||null,confirmed:v.confirmed===true,name:String(v.name||'').slice(0,120),goal:String(v.goal||''),description:String(v.description||''),startDate:isCalendarDate(v.startDate)?v.startDate:'',timeZone:resolveWeeklyTimeZone(v.timeZone),status:['draft','scheduled','active','paused','completed','cancelled'].includes(v.status)?v.status:'draft',revision:Number.isSafeInteger(v.revision)?v.revision:0,blocks:(Array.isArray(v.blocks)?v.blocks:[]).slice(0,13).map(b=>({...b,id:String(b.id||''),name:String(b.name||''),type:b.type||'custom',weeks:Number(b.weeks),plan:clone(b.plan||{routines:[],week:{}}),progression:clone(b.progression||{mode:'manual'})})),pauses:clone(v.pauses||[]),reviews:clone(v.reviews||[])}}
export function validateTrainingCycle(v){const c=normalizeTrainingCycle(v),errors=[];if(!c.name.trim())errors.push('Cycle name');if(!c.startDate)errors.push('Start date');if(c.blocks.some(b=>!b.name.trim()||b.name.length>120))errors.push('Block name');if(!c.blocks.length||c.blocks.length>12||c.blocks.reduce((n,b)=>n+b.weeks,0)>52||c.blocks.some(b=>!Number.isInteger(b.weeks)||b.weeks<1)||new Set(c.blocks.map(b=>b.id)).size!==c.blocks.length)errors.push('Training blocks');if(c.blocks.some(b=>{const p=b.progression||{};return (p.increment!=null&&(!Number.isFinite(p.increment)||p.increment<0))||(p.repsMin!=null&&(!Number.isInteger(p.repsMin)||p.repsMin<1||p.repsMin>100))||(p.repsMax!=null&&(!Number.isInteger(p.repsMax)||p.repsMax<(p.repsMin||1)||p.repsMax>100))||(p.mode==='volume'&&(!Array.isArray(p.weeklySets)||p.weeklySets.length!==b.weeks||p.weeklySets.some(n=>!Number.isInteger(n)||n<1||n>100)))}))errors.push('Progression');if(c.status!=='draft'&&c.blocks.some(b=>!Array.isArray(b.plan.routines)||!b.plan.routines.length&&b.plan.rest!==true||Object.values(b.plan.week||{}).some(id=>id&&!b.plan.routines.some(r=>r.id===id))))errors.push('Block plans');return {valid:!errors.length,errors}}
// A pause owns [start,end). At a block boundary it delays the next start,
// never extends the preceding block. Open pauses project only through today.
export function isCyclePausedOn(c,date){const key=dateKey(date,c.timeZone);return c.pauses?.some(p=>key>=p.start&&(!p.end||key<p.end))===true}
export function buildCycleTimeline(v,now=new Date()){
 const c=normalizeTrainingCycle(v);let offset=0;if(!c.startDate)return []
 const shift=(n,isStart)=>{let boundary=add(c.startDate,n);for(const p of c.pauses){const stop=p.end||dateKey(now,c.timeZone);if(isCalendarDate(p.start)&&(p.start<boundary||isStart&&p.start===boundary)&&stop>p.start)boundary=add(boundary,days(p.start,stop))}return boundary}
 return c.blocks.map((b,index)=>{const firstWeek=offset+1,start=shift(offset*7,true);offset+=b.weeks;const end=shift(offset*7,false);return {...b,cycleId:c.id,cycleVersionId:c.versionId,cycle:c,index,start,end,lastDate:add(end,-1),firstWeek,lastWeek:offset}})
}
export function hasCycleStarted(c,date=new Date()){return c.startDate<=dateKey(date,c.timeZone)&&c.status!=='draft'&&(c.confirmed===true||['completed','cancelled'].includes(c.status))}
export function isCycleBlockStarted(c,block,date=new Date()){const key=dateKey(date,c.timeZone);return c.startedBlockIds?.includes(block.id)||hasCycleStarted(c,date)&&(block.start<key||block.start===key&&!isCyclePausedOn(c,date))}
export function getCycleProgress(v,date=new Date()){
 const c=normalizeTrainingCycle(v),key=dateKey(date,c.timeZone),timeline=buildCycleTimeline(c,date),totalWeeks=c.blocks.reduce((n,b)=>n+b.weeks,0),totalDays=totalWeeks*7
 let elapsedDays=c.startDate?Math.max(0,days(c.startDate,key)):0
 for(const p of c.pauses)if(p.start<key)elapsedDays-=Math.max(0,days(p.start,p.end&&p.end<key?p.end:key))
 elapsedDays=Math.min(totalDays,Math.max(0,elapsedDays))
 const block=isCyclePausedOn(c,date)?null:timeline.find(b=>key>=b.start&&key<b.end)||null,cycleWeek=Math.min(totalWeeks,Math.floor(elapsedDays/7)+1)
 return {block,blockWeek:block?cycleWeek-block.firstWeek+1:null,cycleWeek,totalWeeks,totalDays,elapsedDays,temporalPercent:totalDays?elapsedDays/totalDays*100:0,state:getEffectiveCycleState(c,date,timeline),start:c.startDate,end:timeline.at(-1)?.end}
}
export function getEffectiveCycleState(c,date=new Date(),timeline=buildCycleTimeline(c,date)){
 if(['draft','completed','cancelled'].includes(c.status)||!c.confirmed)return c.status
 const key=dateKey(date,c.timeZone)
 if(key<c.startDate)return 'scheduled'
 if(c.status==='paused'||isCyclePausedOn(c,date))return 'paused'
 return key>=timeline.at(-1)?.end?'ended':'active'
}
export function cyclePeriodsOverlap(a,b){
 const eligible=c=>c.confirmed===true&&['scheduled','active','paused'].includes(c.status)
 const end=c=>c.pauses?.some(p=>!p.end)?'9999-12-31':buildCycleTimeline(c).at(-1)?.end
 return eligible(a)&&eligible(b)&&a.startDate<end(b)&&b.startDate<end(a)
}
export function resolveCycleForDate(cycles,date){return (cycles||[]).find(c=>c.confirmed===true&&getEffectiveCycleState(c,date)==='active'&&getCycleProgress(c,date).block)||null}
export function resolvePeriodizedPlan(s,date){date=isCalendarDate(date)&&date===dateKey(new Date())?new Date():date;const cycle=resolveCycleForDate(s.trainingCycles,date);if(!cycle)return null;const key=dateKey(date,cycle.timeZone),progress=getCycleProgress(cycle,key),block=progress.block,day=new Date(`${key}T12:00:00Z`).getUTCDay(),override=s.dayPlanScopes?.[key]===`${cycle.id}:${block.id}`?s.dayPlan?.[key]:undefined,id=override==='rest'?null:override||block.plan.week?.[day]||null;let routine=block.plan.routines?.find(r=>r.id===id)||((override&&override!=='rest')?s.routines?.find(r=>r.id===id):null);if(routine){routine=clone(routine);const p=block.progression;if(p?.mode==='volume'&&Number.isInteger(p.weeklySets?.[progress.blockWeek-1]))routine.ex=routine.ex.map(e=>({...e,sets:Math.max(1,p.weeklySets[progress.blockWeek-1])}))}return {cycle,block,progress,routine:routine||null,rest:!id,metadata:{version:1,cycleId:cycle.id,cycleVersionId:cycle.versionId||cycle.id,cycleName:cycle.name,blockId:block.id,blockName:block.name||block.type,cycleWeek:progress.cycleWeek,blockWeek:progress.blockWeek,totalWeeks:progress.totalWeeks,plannedDate:key,timeZone:cycle.timeZone}}}
export function normalizePeriodizationSnapshot(v){if(!v||v.version!==1||!v.cycleId||!v.cycleVersionId||!v.blockId||!isCalendarDate(v.plannedDate)||!Number.isInteger(v.cycleWeek)||!Number.isInteger(v.blockWeek))return undefined;return Object.fromEntries(['version','cycleId','cycleVersionId','cycleName','blockId','blockName','cycleWeek','blockWeek','totalWeeks','plannedDate','timeZone'].filter(k=>v[k]!==undefined).map(k=>[k,v[k]]))}

// Validate local guest changes with the same historical boundary as server revisions.
export function validateCycleChange(previous,next,now=new Date()) {
 if(!previous)return validateTrainingCycle(next)
 const errors=[]
 if(previous.revision!==next.revision)errors.push('Unable to save cycle')
 if(['completed','cancelled'].includes(previous.status)&&next.status!==previous.status)errors.push('Started blocks are locked. Only future blocks can change.')
 if(hasCycleStarted(previous,now)){
  if(['draft','scheduled'].includes(next.status)&&next.status!==previous.status)errors.push('Started blocks are locked. Only future blocks can change.')
  if(previous.startDate!==next.startDate||previous.timeZone!==next.timeZone)errors.push('Start date')
  for(const b of buildCycleTimeline(previous,now))if(isCycleBlockStarted(previous,b,now)&&JSON.stringify(previous.blocks[b.index])!==JSON.stringify(next.blocks[b.index]))errors.push('Started blocks are locked. Only future blocks can change.')
 }
 return {valid:!errors.length,errors}
}
