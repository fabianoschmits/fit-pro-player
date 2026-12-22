import { test, expect } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { seed, stateFixture, USER, STUDENT } from './fixtures.test.js'

const NOW=new Date('2026-11-25T15:00:00Z'), RELATIONSHIP='11250000-0000-4000-8000-000000000010'
// Same three-workout/shared-reason fixture as professional-insights.spec.js.
const workouts=['one','two','three'].map((id,index)=>({id,d:`2026-11-${23-index}`,name:`Treino sintético ${id}`,start:Date.parse(`2026-11-${23-index}T12:00:00Z`),end:Date.parse(`2026-11-${23-index}T13:00:00Z`),comparison:{version:1,origin:'professional',planned:[{exerciseId:'0025',workSets:4,muscleWeights:{chest:1}}],adjusted:[{exerciseId:'0025',workSets:4,muscleWeights:{chest:1}}],flexApplied:false},entries:[{id:'0025',sets:[{done:true,r:8,w:20}]}]}))
const insightContext={items:[{student:{id:STUDENT,relationshipId:RELATIONSHIP,displayName:'Aluno sintético',relationshipCreatedAt:'2026-10-01'},coverage:{complete:false},workouts:workouts.map(workout=>({...workout,completedAt:new Date(workout.end).toISOString()})),sharedCheckins:workouts.map(workout=>({workoutId:workout.id,reasons:['time_constraint']})),states:[]}],total:1,hasMore:false,offset:0}
const output=resolve('test-results-management-details/mobile-review/management-details')
function recorder(page,manifestName){
 mkdirSync(output,{recursive:true});const manifest=[],errors=[];page.on('pageerror',error=>errors.push(error.message))
 return async(slug,state='populated synthetic fixture')=>{
  await expect(page.locator('h1').first()).toBeVisible();await expect(page.locator('.fpp-skeleton,.fi-skeleton')).toHaveCount(0)
  const bounds=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));expect(bounds.scrollWidth,slug).toBeLessThanOrEqual(bounds.width+1);expect(errors,slug).toEqual([])
  const image=resolve(output,`${slug}.png`);await page.screenshot({path:image,fullPage:true,animations:'disabled'})
  manifest.push({view:slug,url:page.url(),viewport:page.viewportSize(),state,image,bounds,pageErrors:[...errors]});writeFileSync(resolve(output,`${manifestName}.json`),JSON.stringify(manifest,null,2))
 }
}
test.beforeEach(async({page},info)=>{test.skip(info.project.name!=='desktop-chromium','Explicit390px details matrix');await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(NOW)})

test('selected console insights controls use the accent foreground token',async({page})=>{
 await seed(page,{professional:true,roles:['professional','admin'],rpc:{ops_insights:{rows:[],trend:[],cohorts:[],weekly:[],platforms:[]},ops_insights_workout_engagement:{},ops_insights_refresh_alerts:null}});await page.goto('/#/console/insights')
 const selected=page.locator('.fi-tabs [aria-current="page"]');await expect(selected).toBeVisible()
 for(const theme of ['dark','light']){
  await page.evaluate(value=>{document.documentElement.dataset.theme=value},theme)
  const colors=await selected.evaluate(element=>{const reference=document.createElement('span');reference.style.color='var(--on-acc)';element.append(reference);const expected=getComputedStyle(reference).color;reference.remove();return{expected,actual:getComputedStyle(element).color}})
  expect(colors.actual,theme).toBe(colors.expected)
 }
})

test('populated professional insight list and evidence detail fit mobile',async({page})=>{
 const capture=recorder(page,'professional-insights-manifest')
 await seed(page,{professional:true,rpc:{get_professional_insights_context:insightContext}});await page.goto('/#/professional/insights')
 const alert=page.locator('.professional-insight-card').filter({hasText:'Falta de tempo recorrente'});await expect(alert).toBeVisible();await capture('professional-insights-populated')
 await alert.click();await expect(page.locator('.professional-insight-workout strong')).toHaveText(['Treino sintético one','Treino sintético two','Treino sintético three']);await expect(page).toHaveURL(/alert=/);await capture('professional-insight-evidence-detail')
})

test('professional cycle templates and student cycles expose detail editor block and review',async({page})=>{
 test.setTimeout(120000);const capture=recorder(page,'periodization-manifest'),state=stateFixture()
 // The frozen routine contract matches training-periodization.spec.js; no cycle is activated or saved.
 const frozen={routines:state.routines,week:state.week},templateId='cycle-template-a',cycleId='cycle-student-a'
 const blocks=[{id:'block-adaptation',name:'Adaptação',type:'adaptation',weeks:1,plan:frozen,progression:{mode:'manual'}},{id:'block-strength',name:'Força e condicionamento',type:'strength',weeks:3,plan:frozen,progression:{mode:'manual'}},{id:'block-future',name:'Recuperação',type:'deload',weeks:1,plan:frozen,progression:{mode:'manual'},notes:'Revisar técnica e recuperação.'}]
 const template={id:templateId,authorId:USER,name:'Modelo de ciclo sintético',goal:'Organizar força e recuperação',description:'Modelo reutilizável de cinco semanas.',startDate:'2026-12-01',timeZone:'America/Sao_Paulo',status:'draft',revision:1,confirmed:false,blocks,pauses:[],reviews:[]}
 const cycle={...template,id:cycleId,name:'Ciclo do aluno sintético',startDate:'2026-11-01',status:'active',confirmed:true,versionId:'cycle-version-a',reviews:[{action:'keep',note:'Manter plano e acompanhar a recuperação.',date:'2026-11-20T12:00:00Z'}]}
 const programId='33333333-3333-4333-8333-333333333333',versionId='44444444-4444-4444-8444-444444444444',weeklyPlan={monday:[{exerciseId:'0025',sets:4,reps:8,load:20,rest:90}]}
 const executions=workouts.map(workout=>({id:`execution-${workout.id}`,student_user_id:STUDENT,status:'completed',started_at:new Date(workout.start).toISOString(),completed_at:new Date(workout.end).toISOString(),payload:{...workout,workoutId:workout.id,workoutName:workout.name,durationMs:3600000,periodization:{version:1,cycleId,cycleVersionId:cycle.versionId,blockId:'block-strength',blockName:'Força e condicionamento',plannedDate:workout.d}}}))
 await seed(page,{professional:true,state,rpc:{
  training_cycles_context:[template,cycle],get_professional_insights_context:insightContext,
  professional_programs_page:{items:[{id:programId,title:'Modelo sintético',archived:false}],total:1,offset:0,has_more:false},program_versions:[{id:versionId,program_id:programId,version_number:1,weekly_plan:weeklyPlan,published_at:'2026-10-01T12:00:00Z'}],
  professional_client_detail:[{student_user_id:STUDENT,display_name:'Aluno sintético',assignments:[{id:'assignment-a',status:'active',version_id:versionId,program_title:'Plano do aluno'}],executions:[]}],professional_executions_page:{items:executions,total:3,offset:0,has_more:false},
 }})
 const visit=async(path,slug,ready)=>{await page.goto('/#'+path);await page.reload({waitUntil:'domcontentloaded'});await expect(page.locator('.periodization-view')).toBeVisible();await expect(page.getByText('Carregando',{exact:true})).toHaveCount(0);if(ready)await expect(ready()).toBeVisible();expect(new URL(page.url()).hash).toBe('#'+path);await capture(slug)}
 for(const [base,id,prefix] of [['/professional/periodization',templateId,'cycle-template'],[`/professional/students/${STUDENT}/periodization`,cycleId,'student-cycle']]){
  await visit(base,`${prefix}-populated-list`,()=>page.locator('.period-cycle-card').filter({hasText:id===templateId?template.name:cycle.name}))
  await visit(`${base}?cycle=${id}`,`${prefix}-detail`,()=>page.getByRole('heading',{name:id===templateId?template.name:cycle.name,exact:true}))
  for(const step of ['info','blocks','plans','review'])await visit(`${base}?cycle=${id}&view=edit&step=${step}`,`${prefix}-editor-${step}`,()=>page.locator('.period-steps'))
  await visit(`${base}?cycle=${id}&view=block&block=block-future`,`${prefix}-block-editor`,()=>page.getByRole('combobox',{name:'Copiar um plano de treino',exact:true}))
  if(id===cycleId){
   await visit(`${base}?cycle=${id}&view=review`,`${prefix}-review`,()=>page.getByRole('heading',{name:'Revisão do ciclo',exact:true}));await expect(page.locator('.period-metrics').first()).toContainText('3')
   await visit(`${base}?cycle=${id}&view=review&block=block-strength`,`${prefix}-block-review`,()=>page.getByRole('heading',{name:'Revisão do ciclo',exact:true}))
  }
 }
})

test('system tables keep readable headers inside local horizontal scroll',async({page})=>{
 const capture=recorder(page,'system-tables-manifest')
 await seed(page,{professional:true,roles:['professional','admin'],rpc:{ops_system_health:{database_size:'120 MB',active_queries:[{pid:1234,usename:'fixture_user',state:'active',duration:'00:00:02',query:'select synthetic_fixture_rows from local_visual_review',query_start:NOW.toISOString()}],cron_jobs:[{jobid:1,jobname:'synthetic-maintenance',schedule:'0 0 * * *',command:'select synthetic_visual_review_maintenance()',active:true}],cron_runs:[{jobid:1,status:'succeeded',start_time:NOW.toISOString(),duration_ms:20,return_message:'OK'}],table_sizes:[{table_name:'synthetic_visual_review',size:'120 MB'}],system_errors:[{id:'synthetic-error',severity:'warning',source:'visual fixture',message:'Exemplo de ocorrência sintética',created_at:NOW.toISOString(),details:{review:true}}],unresolved_error_count:1}}})
 for(const tab of ['queries','cron','storage','errors']){
  await page.goto('/#/console/system?tab='+tab);await expect(page.locator('.console-table').first()).toBeVisible();await expect(page.locator('.fpp-skeleton')).toHaveCount(0)
  const tables=await page.locator('.console-table-container').evaluateAll(containers=>containers.map(container=>({client:container.clientWidth,scroll:container.scrollWidth,overflow:getComputedStyle(container).overflowX,headers:[...container.querySelectorAll('th')].map(th=>getComputedStyle(th).whiteSpace)})))
  expect(tables.every(table=>table.overflow==='auto'&&table.scroll>table.client&&table.headers.every(value=>value==='nowrap'))).toBe(true)
  await capture(`console-system-${tab}-readable-table`)
 }
})

test('focused student sections expose their content in the first mobile viewport',async({page})=>{
 const capture=recorder(page,'student-focused-sections-manifest')
 await seed(page,{professional:true,rpc:{
  professional_client_detail:[{student_user_id:STUDENT,display_name:'Ana Carolina de Oliveira',avatar_ref:'avatar-21',relationship_created_at:'2026-10-01T12:00:00Z',assignments:[],executions:[],profile:{heightCm:176,birthDate:'1992-10-10',sex:'female',goal:'build_muscle',startWeight:68},weight_history:[{id:'weight-a',measured_on:'2026-10-10',weight_kg:68}],measurements:[]}],
  professional_student_note:{body:'',updated_at:null},professional_executions_page:{items:[],total:0,offset:0,has_more:false},list_professional_student_notes:[{id:'note-a',body:'Preferência por treinos pela manhã.',created_at:'2026-10-20T12:00:00Z'}],get_professional_insights_context:{items:[],total:0,hasMore:false},
 }})
 for(const [section,heading] of [['history','Histórico de treinos'],['notes','Anotações privadas'],['relationship','Vínculo']]){
  await page.goto(`/#/professional/students/${STUDENT}?section=${section}`)
  const identity=page.locator('.professional-student-identity'),content=page.getByRole('heading',{name:heading,exact:true})
  await expect(identity).toHaveAttribute('data-compact','true');await expect(identity.locator('.professional-student-facts')).toHaveCount(0);await expect(content).toBeVisible()
  await expect(page.locator('.professional-insights-preview')).toHaveCount(0);await expect(page.locator(`.management-content>a[href="#/professional/students/${STUDENT}/periodization"]`)).toHaveCount(0)
  expect(await identity.evaluate(element=>element.nextElementSibling.classList.contains('management-section-nav'))).toBe(true)
  const box=await content.boundingBox();expect(box.y+box.height).toBeLessThan(600)
  await capture(`professional-student-${section}-focused`)
 }
 await page.goto(`/#/professional/students/${STUDENT}?section=summary`)
 await expect(page.locator('.professional-student-identity .professional-student-facts')).toHaveCount(0)
 await expect(page.locator('.professional-insights-preview')).toBeVisible()
 await expect(page.locator('.student-task-grid').getByRole('link',{name:'Ciclos de treino',exact:true})).toBeVisible()
 await capture('professional-student-summary-full')
 await page.getByRole('button',{name:'Ver perfil completo de Ana Carolina de Oliveira'}).click()
 const profile=page.getByRole('dialog').locator('.professional-student-facts').first()
 for(const label of ['Altura','Peso atual','Idade','Tempo habitual de treino'])await expect(profile).toContainText(label)
})

test('prescription preview separates its lines and console training translates stored profile values',async({page})=>{
 const capture=recorder(page,'preview-profile-labels-manifest'),programId='33333333-3333-4333-8333-333333333333',state=stateFixture()
 await seed(page,{professional:true,roles:['professional','admin'],rpc:{
  programs:[{id:programId,professional_user_id:USER,title:'Força e condicionamento',archived:false}],program_versions:[{id:'version-a',program_id:programId,version_number:1,weekly_plan:{monday:[{exerciseId:'0025',sets:3,reps:10,load:25,rest:90}]},published_at:'2026-10-01T12:00:00Z'}],
  ops_user_detail:[{user_id:STUDENT,display_name:'Aluno sintético',roles:[],account_kind:'account'}],ops_user_training:{has_snapshot:true,profile:state.profile,routines:state.routines,week:state.week,workout_count:0,recent_workouts:[],bodyweight:[]},
 }})
 await page.goto(`/#/professional/templates/${programId}`);const exercise=page.locator('.training-exercise-card:visible').first();await expect(exercise).toBeVisible()
 const lines=await exercise.locator('.routine-item-main>.grow').evaluate(element=>[...element.children].map(node=>({top:node.getBoundingClientRect().top,bottom:node.getBoundingClientRect().bottom})))
 expect(lines[0].bottom+3).toBeLessThanOrEqual(lines[1].top);expect(lines[1].bottom+3).toBeLessThanOrEqual(lines[2].top);await capture('professional-template-detail-spaced')
 await page.goto(`/#/console/users/${STUDENT}?section=training`);await expect(page.locator('.cx-kv-value').filter({hasText:'Masculino'})).toBeVisible();await expect(page.locator('.cx-kv-value').filter({hasText:'Ganhar massa muscular'})).toBeVisible();await capture('console-user-training-labels')
})
