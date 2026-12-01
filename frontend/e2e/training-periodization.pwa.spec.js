import { test, expect } from '@playwright/test'
import { seed, stateFixture, startWorkoutExecution } from './fixtures.test.js'

test('periodized prescription and completed series survive a fully offline reload',async({page,context})=>{
 await page.clock.setFixedTime(new Date('2026-12-01T15:00:00Z'))
 const state=stateFixture()
 state.trainingCycles=[{id:'offline-cycle',versionId:'offline-version',name:'Ciclo offline sintético',status:'scheduled',confirmed:true,revision:1,startDate:'2026-12-01',timeZone:'America/Sao_Paulo',pauses:[],reviews:[],blocks:[{id:'offline-block',name:'Bloco confirmado',type:'adaptation',weeks:1,plan:{routines:structuredClone(state.routines),week:state.week},progression:{mode:'manual'}}]}]
 await seed(page,{state})
 // Guest fixture only; no production account or database participates.
 await page.route('https://*.supabase.co/**',route=>route.abort())
 await page.goto('/#/home')
 await expect(page.locator('.home-now--planned')).toContainText('Ciclo offline sintético')
 await page.locator('.home-now--planned').getByRole('button',{name:/Começar/}).click()
 await startWorkoutExecution(page)
 await page.evaluate(async()=>{
  await navigator.serviceWorker.ready
  if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))
 })
 await page.locator('.set-start-action').click()
 await page.getByRole('button',{name:'Concluir série 1',exact:true}).click()
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('gym_state_v1')).active)
 expect(before.entries[0].sets[0].done).toBe(true)
 await context.setOffline(true)
 await page.reload({waitUntil:'domcontentloaded'})
 expect(await page.evaluate(()=>navigator.onLine)).toBe(false)
 await expect(page.locator('.active-workout')).toBeVisible()
 const recovered=await page.evaluate(()=>JSON.parse(localStorage.getItem('gym_state_v1')).active)
 expect(recovered.id).toBe(before.id)
 expect(recovered.periodization).toEqual(before.periodization)
 expect(recovered.periodization).toMatchObject({cycleId:'offline-cycle',cycleVersionId:'offline-version',blockId:'offline-block',blockWeek:1,cycleWeek:1,timeZone:'America/Sao_Paulo'})
 expect(recovered.entries).toEqual(before.entries)
 expect(recovered.comparison).toEqual(before.comparison)
 await page.locator('.workout-session-footer').getByRole('button',{name:/Terminar/}).click()
 await page.getByRole('dialog').last().getByRole('button',{name:'Terminar treino',exact:true}).click()
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gym_state_v1')).workouts.length)).toBe(1)
 await context.setOffline(false)
 await page.reload()
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('gym_state_v1')).workouts)
 expect(saved).toHaveLength(1)
 expect(saved[0].id).toBe(before.id)
 expect(saved[0].periodization).toEqual(before.periodization)
 // Completed DTOs normalize auxiliary plan/topW fields; execution and prescription stay identical.
 const execution=entries=>entries.map(({id,sets,target,muscleSnapshot})=>({id,sets,target,muscleSnapshot}))
 expect(execution(saved[0].entries)).toEqual(execution(before.entries))
 expect(saved[0].comparison).toEqual(before.comparison)
})
