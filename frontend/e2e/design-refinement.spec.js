import {test,expect} from '@playwright/test'
import {seed,USER} from './fixtures.test.js'
import {weeklyState,WEEKLY_NOW} from './weekly-fixtures.js'
const personal=['/home','/plan','/plan/r/e2e-routine','/library','/progress','/progress/exercises','/progress/muscles','/progress/activity','/progress/weight','/progress/weekly','/progress/training-map','/progress/history','/progress/body','/progress/photos','/settings','/more','/account','/support']
for(const width of [320,390])test(`personal screen families fit ${width}`,async({page},info)=>{
 await page.setViewportSize({width,height:800});await page.emulateMedia({reducedMotion:'reduce'})
 await page.clock.install({time:WEEKLY_NOW})
 const state=weeklyState();state.workouts.forEach((workout,index)=>{workout.id=`12070000-0000-4000-8000-${String(index+1).padStart(12,'0')}`})
 const sessions=state.workouts.map(workout=>({id:workout.id,user_id:USER,status:'completed',revision:1,writer_token:'fixture',mass_unit:'kg',prescription_snapshot:{exercises:[],comparison:workout.comparison},started_at:`${workout.d}T10:00:00Z`,completed_at:`${workout.d}T11:00:00Z`,updated_at:`${workout.d}T11:00:00Z`}))
 await seed(page,{authenticated:true,state,rpc:{workout_sessions:(_args,{request})=>new URL(request.url()).searchParams.get('status')==='eq.active'?null:sessions,workout_session_operations:state.workouts.map(workout=>({session_id:workout.id,user_id:USER,kind:'session_completed',payload:{workout}}))}})
 const failures=[];page.on('pageerror',error=>failures.push(error.message))
 for(const path of personal){
  await page.goto('/#'+path);await expect(page.locator('#app')).toBeVisible()
  await expect(page.locator('h1,h2,h3').first()).toBeVisible()
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),{message:path}).toBe(true)
  if(width===390&&['/home','/plan','/progress/weekly','/progress/training-map'].includes(path))await page.screenshot({path:info.outputPath(path.replaceAll('/','-')+'.png'),fullPage:true})
 }
 expect(failures).toEqual([])
})
test('management shells fit 360 and 430 and console preserves desktop access',async({page},info)=>{
 await seed(page,{professional:true,roles:['professional','admin']});await page.emulateMedia({reducedMotion:'reduce'})
 for(const width of [360,430,1280]){
  await page.setViewportSize({width,height:800})
  for(const path of ['/professional','/professional/students','/professional/templates','/professional/invites','/professional/insights','/professional/periodization','/console','/console/users','/console/professionals','/console/support','/console/faq']){
   await page.goto('/#'+path);await expect(page.locator('#app')).toBeVisible();await expect.poll(()=>page.evaluate(()=>location.hash.split('?')[0])).toBe('#'+path);await expect(page.locator('h1,h2,h3').first()).toBeVisible()
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),{message:`${width} ${path}`}).toBe(true)
   if(width===360&&['/professional/insights','/console/users'].includes(path))await page.screenshot({path:info.outputPath(path.replaceAll('/','-')+'.png'),fullPage:true})
  }
 }
})
test('all theme accent button pairs meet AA contrast',async({page})=>{
 await seed(page);await page.goto('/#/home');await expect(page.locator('.home-view')).toBeVisible()
 const pairs=await page.evaluate(()=>{
  const root=document.documentElement,probe=document.createElement('button');probe.className='btn primary';probe.style.transition='none';probe.textContent='Contrast';document.body.append(probe)
  const luminance=rgb=>rgb.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
  const result=[]
  for(const theme of ['dark','light'])for(const accent of ['lime','sky','orange','violet','pink','red','teal','gold','caramel']){
   root.dataset.theme=theme;root.dataset.accent=accent;const style=getComputedStyle(probe),fg=luminance(style.color.match(/[\d.]+/g).map(Number)),bg=luminance(style.backgroundColor.match(/[\d.]+/g).map(Number));result.push({theme,accent,ratio:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)})
  }probe.remove();return result
 })
 expect(pairs.filter(pair=>pair.ratio<4.5)).toEqual([])
})
