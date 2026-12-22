import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { seed, STUDENT } from './fixtures.test.js'
const output=resolve('../output/ux-cards/profile')
test('coaching profile gives direct tasks, a real latest session and body details on demand',async({page},info)=>{
 test.skip(info.project.name!=='desktop-chromium','Explicit phone and desktop matrix');test.setTimeout(150000)
 mkdirSync(output,{recursive:true});await page.emulateMedia({reducedMotion:'reduce'})
 const errors=[];page.on('pageerror',error=>errors.push(error.message))
 const execution={id:'last-shared',status:'completed',started_at:'2026-12-20T10:00:00Z',completed_at:'2026-12-20T10:30:00Z',program_title:'Força A',payload:{workoutName:'Força A',entries:[{id:'0025',sets:[{done:true,w:25,r:10}]}]}}
 await seed(page,{professional:true,rpc:{program_versions:[{id:'version',workout_titles:{monday:'Força de braços',friday:'Treino posterior'},weekly_plan:{monday:[{exerciseId:'0025',sets:3,reps:10,load:25,rest:90}],friday:[{exerciseId:'0043',sets:4,reps:8,load:30}]}}],professional_client_detail:[{student_user_id:STUDENT,display_name:'Ana Carolina de Oliveira',avatar_ref:'avatar-21',relationship_created_at:'2026-10-10T12:00:00Z',assignments:[{id:'selected',status:'active',is_selected:true,program_title:'Força e condicionamento individual',version_id:'version',version_number:2}],executions:[execution],profile:{heightCm:176,birthDate:'1992-10-10',sex:'female',goal:'build_muscle',experience:'intermediate',startWeight:68},weight_history:[{id:'w',measured_on:'2026-10-10',weight_kg:68}],measurements:[{id:'m',measured_on:'2026-10-10',measurements_cm:{chest:95},note:'Private body note'}]}],professional_executions_page:{items:[execution],total:1,offset:0,has_more:false},get_professional_insights_context:{items:[],total:0,hasMore:false},professional_plan_drafts:[],list_professional_student_notes:[]}})
 const base='/professional/students/'+STUDENT
 const shot=async(width,name)=>{expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(errors).toEqual([]);await page.screenshot({path:resolve(output,width+'-'+name+'.png'),fullPage:true,animations:'disabled'})}
 for(const width of [320,390,1440]){
  await page.setViewportSize({width,height:900});await page.goto('/#'+base);await expect(page.locator('.student-primary-training')).toBeVisible();await expect(page.locator('.management-header h1')).toBeVisible()
  await expect(page.locator('.professional-student-identity .professional-student-facts')).toHaveCount(0)
  const tasks=page.locator('.student-task-grid');for(const section of ['training','evolution','history','notes','relationship'])await expect(tasks.locator('a[href*="section='+section+'"]')).toBeVisible()
  await expect(tasks.locator('a[href$="/periodization"]')).toBeVisible();await expect(page.locator('.student-latest-activity a')).toHaveAttribute('href',/execution=last-shared/);await shot(width,'overview')
  await page.locator('.student-latest-activity a').click();await expect(page.locator('.professional-execution-card')).toHaveAttribute('open','');await shot(width,'last-session')
  for(const [section,selector] of [['training','.professional-student-training'],['evolution','.professional-student-evolution'],['notes','.professional-private-notes'],['relationship','.student-relationship-card']]){
   await page.locator('.student-task-grid a[href*="section='+section+'"] ').click();await expect(page.locator(selector)).toBeVisible()
   if(section==='training'){
    const preview=page.locator('.student-training-preview')
    await preview.getByRole('button',{name:'Sexta-feira',exact:true}).click()
    await expect(preview).toContainText('Treino posterior')
    await preview.getByRole('button',{name:'Segunda-feira',exact:true}).click()
    await expect(preview.locator('.training-exercise-card')).toContainText('Supino com barra')
    await expect(preview.locator('.training-exercise-card')).toContainText('25 kg')
   }
   await shot(width,section)
  }
 }
 await page.setViewportSize({width:320,height:900});await page.goto('/#'+base);await page.getByRole('button',{name:'Ver perfil completo de Ana Carolina de Oliveira'}).click();const dialog=page.getByRole('dialog');await expect(dialog).toContainText('1,76 m');await expect(dialog).toContainText('68 kg');await expect(dialog).toContainText('95 cm');await expect(dialog).not.toContainText('Private body note');await shot(320,'profile-details')
})
