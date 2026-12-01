import {test,expect} from '@playwright/test'
import {seed,stateFixture,startWorkoutExecution} from './fixtures.test.js'
// Regression: an old follower must adopt the entire durable journal, not just active/timer.
test('handoff after completion preserves every domain and pending journal on the next write', async ({page,context}) => {
 const state=stateFixture();state.routines[0].ex[0].sets=3;state.notifications={rest:false,timedSet:false}
 await seed(page,{state});await context.route('https://*.supabase.co/**',route=>route.abort())
 await page.goto('/#/home')
 const follower=await context.newPage();await follower.goto('/#/home')
 await expect(follower.getByRole('button',{name:/Começar/}).first()).toBeVisible()
 await page.locator('.home-now--planned').getByRole('button',{name:/Começar/}).click();await startWorkoutExecution(page)
 await page.locator('.set-start-action').click();await page.getByRole('button',{name:'Concluir série 1',exact:true}).click()
 await page.locator('.workout-session-footer').getByRole('button',{name:/Terminar/}).click()
 await page.getByRole('dialog').last().getByRole('button',{name:'Terminar treino',exact:true}).click()
 await expect(page.locator('.workout-finish-note')).toBeVisible()
 await page.locator('.workout-finish-note').getByRole('button',{name:'Terminar treino',exact:true}).click()
 await expect(page.locator('.workout-finish-note')).toHaveCount(0)
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gym_state_v1')).workouts.length)).toBe(1)
 // Synthetic update from the owner through the real store, including unsent operations.
 const expected=await page.evaluate(async()=>{
  const modulePath='/src/store/useStore.js';const {useStore}=await import(modulePath)
  const store=useStore.getState(),s=structuredClone(store.S),w=s.workouts[0].id
  s.routines[0].name='Rotina atualizada A';s.theme='light';s.restSec=105
  s.bodyweight=[{id:'weight-a',d:'2026-12-01',w:81,t:1796122800000}]
  s.bodyMeasurements=[{id:'measure-a',date:'2026-12-01',values:{waist:85}}]
  s.trainingCheckIns={[w]:{version:1,status:'dismissed',dismissedAt:'2026-12-01T12:00:00Z'}}
  s.pendingCheckinOperations=[{accountId:'synthetic-account',workoutId:w,operationId:'pending-a',expectedRevision:0,record:s.trainingCheckIns[w]}]
  s.trainingCycles=[{id:'draft-a',versionId:'draft-version-a',name:'Rascunho A',status:'draft',confirmed:false,startDate:'2026-12-01',timeZone:'America/Sao_Paulo',revision:0,blocks:[{id:'block-a',name:'Adaptação',type:'adaptation',weeks:1,plan:{routines:[],week:{}}}],pauses:[],reviews:[]}]
  s._syncBases={preferences:{displayUnit:'kg',values:{theme:'dark'}}}
  s._pendingSync={body:true,preferences:true};s._pendingWorkoutDeletes=['delete-pending-a']
  if(!store.replaceState(s,false))throw new Error('fixture owner write failed')
  return JSON.parse(localStorage.getItem('gym_state_v1'))
 })
 await page.close();await follower.bringToFront()
 // New workout is a real subsequent write and must not erase the previous completion.
 await follower.evaluate(async()=>{const modulePath='/src/store/useStore.js';const {useStore}=await import(modulePath);const s=useStore.getState();if(!s.replaceState({...s.S,sound:true},false))throw new Error('handoff write failed')})
 const actual=await follower.evaluate(()=>JSON.parse(localStorage.getItem('gym_state_v1')))
 for(const field of ['workouts','routines','trainingCycles','trainingCheckIns','bodyweight','bodyMeasurements','pendingCheckinOperations','_pendingSync','_pendingWorkoutDeletes','_syncBases','theme','restSec'])expect(actual[field]).toEqual(expected[field])
 expect(actual.active).toBeNull();expect(actual.sound).toBe(true)
})

test('periodization, Flex, timer, check-in, BodyMap and weekly summary share one completed workout',async({page,context})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.clock.setFixedTime(new Date('2026-12-01T15:00:00Z'))
 const s=stateFixture();s.routines[0].ex=[{id:'0025',sets:10,reps:10,weight:20,rest:90},{id:'0047',sets:10,reps:10,weight:20,rest:90}];s.notifications={rest:false,timedSet:false}
 s.trainingCycles=[{id:'cycle-integrated',versionId:'version-integrated',name:'Ciclo integrado',status:'scheduled',confirmed:true,revision:1,startDate:'2026-12-01',timeZone:'America/Sao_Paulo',pauses:[],reviews:[],blocks:[{id:'block-integrated',name:'Deload confirmado',type:'deload',weeks:1,plan:{routines:structuredClone(s.routines),week:s.week},progression:{mode:'manual'}}]}]
 await seed(page,{state:s});await context.route('https://*.supabase.co/**',route=>route.abort())
 await page.goto('/#/home');await expect(page.locator('.home-now--planned')).toContainText('Ciclo integrado')
 await page.locator('.home-now--planned').getByRole('button',{name:/Começar/}).click()
 await page.locator('.active-workout').getByRole('button',{name:'Começar treino',exact:true}).click()
 await page.getByRole('button',{name:'20 min',exact:true}).click();await page.getByRole('button',{name:'Confirmar duração',exact:true}).click()
 await expect(page.getByRole('dialog',{name:'Quanto tempo vai treinar hoje?'})).toHaveCount(0)
 await page.getByRole('button',{name:'Confirmar treino',exact:true}).click()
 await expect(page.locator('.set-start-action')).toBeVisible()
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gym_state_v1')))
 const planned=(await read()).active
 expect(planned.periodization.blockId).toBe('block-integrated');expect(planned.comparison.planned.reduce((n,r)=>n+r.workSets,0)).toBe(20)
 expect(planned.comparison.flexApplied).toBe(true)
 expect(planned.comparison.adjusted.reduce((n,r)=>n+r.workSets,0)).toBeLessThan(20)
 await page.locator('.set-start-action').click();await page.getByRole('button',{name:'Concluir série 1',exact:true}).click()
 await expect(page.locator('#timer')).toBeVisible()
 const deadline=(await read()).deviceTimer.endsAt
 await page.getByRole('button',{name:'Aumentar 15s',exact:true}).click()
 await expect.poll(async()=>(await read()).deviceTimer.endsAt).toBe(deadline+15000)
 await page.locator('#timer').getByRole('button',{name:'Pular',exact:true}).click();await expect(page.locator('#timer')).toHaveCount(0)
 await page.locator('.workout-session-footer').getByRole('button',{name:/Terminar/}).click()
 await page.getByRole('dialog').last().getByRole('button',{name:'Terminar treino',exact:true}).click()
 await expect(page.locator('.workout-finish-note')).toBeVisible()
 await page.locator('.workout-finish-note').getByRole('button',{name:'Terminar treino',exact:true}).click()
 await expect(page.locator('.finish-summary')).toBeVisible()
 await page.locator('[data-training-checkin-summary]').getByRole('button',{name:'Informar o motivo',exact:true}).click()
 await page.locator('[data-training-checkin]').getByRole('button',{name:'Falta de tempo',exact:true}).click()
 await page.locator('[data-training-checkin] textarea').fill('Observação sintética privada')
 await page.getByRole('button',{name:'Salvar resposta',exact:true}).click()
 await expect(page.locator('.finish-summary')).toBeVisible()
 const saved=(await read()).workouts[0];expect(saved.comparison).toEqual(planned.comparison);expect(saved.periodization).toEqual(planned.periodization)
 await page.locator('.finish-summary').getByRole('button',{name:'Início',exact:true}).click()
 await expect(page.locator('.finish-summary')).toHaveCount(0)
 await page.goto('/#/progress/training-map?session='+saved.id)
 await expect(page.locator('.training-comparison-view')).toContainText('FPP Flex aplicado')
 await expect(page.locator('[data-training-checkin-summary]')).toContainText('Falta de tempo')
 await expect(page.locator('[data-training-checkin-summary]')).toContainText('Observação sintética privada')
 for(const theme of ['light','dark']){
  await page.evaluate(async theme=>{const modulePath='/src/store/useStore.js';const {useStore}=await import(modulePath);useStore.getState().update(s=>{s.theme=theme})},theme)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 }
 await page.goto('/#/progress/weekly?week=2026-11-30')
 await expect(page.locator('[data-weekly-metric="workouts"] > strong')).toHaveText('1')
 await expect(page.locator('[data-weekly-checkin]')).toContainText('Falta de tempo')
 expect((await read()).workouts).toHaveLength(1);expect(errors).toEqual([])
})

test('authenticated boot starts sync only after cache ownership; follower takeover reloads its journal',async({page,context})=>{
 const {USER}=await import('./fixtures.test.js')
 const s=stateFixture();await seed(page,{authenticated:true,state:s})
 let preferenceReads=0
 page.on('request',r=>{if(r.url().includes('/account_preferences'))preferenceReads++})
 await page.goto('/#/home');await expect(page.locator('.home-now--planned')).toBeVisible()
 await expect.poll(()=>page.evaluate(async()=>{const modulePath='/src/store/useUI.js';const {useUI}=await import(modulePath);return useUI.getState().sessionReadOnly})).toBe(false)
 await expect.poll(()=>preferenceReads).toBeGreaterThan(0)
 const follower=await context.newPage();await seed(follower,{authenticated:true,state:s})
 let followerReads=0;follower.on('request',r=>{if(r.url().includes('/account_preferences'))followerReads++})
 await follower.goto('/#/home');await expect(follower.locator('.home-now--planned')).toBeVisible()
 expect(followerReads).toBe(0)
 await page.close();await follower.bringToFront()
 await expect.poll(()=>followerReads).toBeGreaterThan(0)
 await expect.poll(()=>follower.evaluate(async()=>{const modulePath='/src/store/useUI.js';const {useUI}=await import(modulePath);return useUI.getState().sessionReadOnly})).toBe(false)
 expect(await follower.evaluate(user=>JSON.parse(localStorage.getItem('fpp_account_cache_v1:'+user)).ownerId,USER)).toBe(USER)
})
