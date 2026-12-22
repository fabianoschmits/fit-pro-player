import { test, expect } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { seed, stateFixture, USER, STUDENT } from './fixtures.test.js'

const PRO='77777777-7777-4777-8777-777777777777', PROGRAM='33333333-3333-4333-8333-333333333333', VERSION='44444444-4444-4444-8444-444444444444', ASSIGNMENT='55555555-5555-4555-8555-555555555555', TICKET='99999999-9999-4999-8999-999999999999'
const stamp='2026-10-15T12:00:00Z', name='Ana Carolina de Oliveira', plan={monday:[{exerciseId:'0025',sets:3,reps:10,load:25,rest:90}]}
const program={id:PROGRAM,professional_user_id:USER,title:'Força e condicionamento',description:'Progressão individual com atenção à técnica.',archived:false,workout_count:1,weekly_plan:plan}
const version={id:VERSION,program_id:PROGRAM,version_number:2,weekly_plan:plan,published_at:stamp}
const person={professional_user_id:PRO,relationship_id:'relationship',professional_name:name,bio:'Acompanhamento individual de força e condicionamento.',specialties:['musculação','condicionamento físico'],city_region:'São Paulo e online',registration_type:'CREF',registration_number:'012345-G/SP',verification_status:'verified',linked_at:stamp,received_count:1}
const material={assignment_id:ASSIGNMENT,library_plan_id:'received-plan',program_id:PROGRAM,version_id:VERSION,title:program.title,status:'active',version_number:2,assigned_at:stamp,published_at:stamp,weekly_plan:plan}
const state=stateFixture(), draft={id:'plan-draft',student_id:STUDENT,relationship_id:'fixture-cycle',title:program.title,revision:1,sent_revision:0,updated_at:stamp,workspace:{...state,routines:[{id:'routine-a',name:'Treino A',emoji:'dumbbell',ex:[{id:'0025',sets:3,reps:10,weight:25,rest:90}]}],week:{1:'routine-a'}}}
const account={user_id:STUDENT,display_name:name,email:'ana@example.invalid',roles:['professional'],professional_name:name,has_professional_profile:true,verification_status:'pending',created_at:stamp,city_region:'São Paulo',registration_type:'CREF',registration_number:'012345-G/SP'}
const request={id:'request-a',student_user_id:STUDENT,professional_user_id:USER,display_name:name,status:'pending',created_at:stamp}
const rpc={
  professional_dashboard_summary:{active_students:1,attention_students:1,today_workouts:1,active_programs:1,pending_invites:1,today:[{student_user_id:STUDENT,display_name:name,workout_title:'Treino A'}],recent_activity:[]},
  professional_students_page:{items:[{student_user_id:STUDENT,display_name:name,attention_reasons:['draft']}],total:1,offset:0,has_more:false},
  professional_programs_page:{items:[program],total:1,offset:0,has_more:false},programs:[program],program_versions:[version],professional_plan_drafts:[draft],
  professional_profiles:{user_id:USER,professional_name:name,bio:person.bio,specialties:person.specialties,city_region:person.city_region,registration_type:'CREF',registration_number:'012345-G/SP',verification_status:'verified'},
  professional_client_detail:[{student_user_id:STUDENT,display_name:name,avatar_ref:'avatar-21',relationship_created_at:stamp,assignments:[],executions:[],profile:{heightCm:176,birthDate:'1992-10-10',sex:'female',goal:'build_muscle',experience:'intermediate',startWeight:68},weight_history:[{id:'weight-a',measured_on:'2026-10-10',weight_kg:68}],measurements:[{id:'measure-a',measured_on:'2026-10-10',measurements_cm:{chest:95},note:'Referência'}]}],
  professional_client_summaries:[{student_user_id:STUDENT,display_name:name,relationship_created_at:stamp}],professional_student_note:{body:'',updated_at:null},list_professional_student_notes:[{id:'note-a',body:'Preferência por treinos no período da manhã.',created_at:stamp}],professional_executions_page:{items:[],total:0,offset:0,has_more:false},
  professional_link_requests_page:{items:[request],total:1},professional_link_request_detail:request,
  professional_invites:[{id:'personal',code:'ANASOUZA',status:'pending',kind:'code',is_personal:true,created_at:stamp},{id:'generated',code:'A1B2C3D4E5',status:'pending',kind:'code',is_personal:false,created_at:stamp}],
  athlete_plan_library_page:{items:[{id:'received-plan',source_type:'professional',title:program.title,professional_name:name,version,available:true,created_at:stamp}],total:1},student_professional_cards:[person],student_link_requests:[],student_professional_detail:[{professional:person,relationship:{id:'relationship',status:'active',linked_at:stamp},materials:[material],executions:[]}],preview_professional_invite:[{...person,professional_name:name}],
  get_professional_insights_context:{items:[],total:0,hasMore:false},training_cycles_context:[],program_assignments:[],
  ops_overview:[{user_count:26,professional_count:8,pending_verification_count:3,new_users_7d:5}],ops_list_users:[account],ops_user_detail:[account],ops_list_professionals:[account],
  ops_user_training:{has_snapshot:true,profile:state.profile,routines:state.routines,week:state.week,workout_count:0,recent_workouts:[],bodyweight:[{d:'2026-10-10',w:68}]},
  ops_system_health:{database_size:'120 MB',active_queries:[],cron_jobs:[],cron_runs:[],table_sizes:[],system_errors:[],unresolved_error_count:0},
  ops_insights:{rows:[],trend:[],cohorts:[],weekly:[],platforms:[]},ops_insights_workout_engagement:{},ops_user_insights_support:[],ops_insights_refresh_alerts:null,
  ops_support_overview:[{unread_count:1,pending_count:1}],support_list_categories:[{slug:'question',label:'Dúvida'}],
  ops_support_list_tickets:[{ticket_id:TICKET,user_id:STUDENT,display_name:name,email:account.email,subject:'Dúvida sobre o plano semanal e os exercícios',category_label:'Dúvida',status:'pending',priority:'normal',last_message_at:stamp}],
  ops_support_ticket_detail:{ticket:{id:TICKET,user_id:STUDENT,subject:'Dúvida sobre o plano semanal e os exercícios',status:'pending',priority:'normal',created_at:stamp,assigned_admin_id:USER},category:{slug:'question',label:'Dúvida'},messages:[{id:'message-a',author_kind:'user',body:'Como posso distribuir meus treinos durante a semana?',created_at:stamp}],events:[]},
  ops_support_mark_read:null,ops_support_list_faq:[{article_id:'faq-a',question:'Como começar a treinar?',answer:'Abra Plano, organize sua semana e escolha uma rotina.',category_slug:'question',category_label:'Dúvida',sort_order:1,is_published:true}],
  ops_list_notifications:{items:[{id:'notification-a',kind:'support',title:'Mensagem recebida',body:'Ana enviou uma dúvida sobre o plano semanal.',target_path:`/console/support/${TICKET}`,created_at:stamp,read_at:null}],unread_count:1,has_more:false},ops_mark_notifications_read:null,
}

const auditRoot = process.env.FPP_MANAGEMENT_AUDIT_DIR || '../output/ux-management-2026-12-20/management-audit'
for (const auditWidth of [320,390,1440]) test(`management and console screen audit at ${auditWidth}`,async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='desktop-chromium','One explicit mobile viewport matrix')
 test.setTimeout(240000)
 const output=resolve(auditRoot,String(auditWidth));mkdirSync(output,{recursive:true})
 const manifest=[],errors=[];page.on('pageerror',error=>errors.push(error.message))
 await page.setViewportSize({width:auditWidth,height:960});await page.emulateMedia({reducedMotion:'reduce'});await seed(page,{professional:true,roles:['professional','admin'],rpc})
 // Each route is an independent review sample; do not carry an unfinished invite handoff into the next page.
 await page.addInitScript(()=>sessionStorage.removeItem('fpp-pending-invite'))
 const capture=async(slug,stateName='populated synthetic fixture',fullPage=true)=>{
   await expect(page.locator('.management-content .fpp-skeleton,.console-main .fpp-skeleton,.fi-skeleton')).toHaveCount(0)
   await expect(page.locator('h1').first()).toBeVisible()
   await expect(page.locator('main,.periodization-view').getByText(/^Carregando(?:[ .…]|$)/)).toHaveCount(0)
   if (slug === 'professional-request') {
     const name = page.locator('.management-person-strip h2')
     await expect(name).toBeVisible()
     expect(await name.evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThanOrEqual(180)
   }
   const overflow=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}))
   expect.soft(overflow.scrollWidth,slug).toBeLessThanOrEqual(overflow.width+1)
   expect.soft(errors,slug).toEqual([])
   const image=resolve(output,`${slug}.png`);await page.screenshot({path:image,fullPage,animations:'disabled'})
   const summaries=page.locator('details:not(.fpp-phone-country):not([open]) > summary:visible'); const disclosureCount=await summaries.count(); for(let i=0;i<Math.min(disclosureCount,6);i++){const next=page.locator('details:not(.fpp-phone-country):not([open]) > summary:visible').first();if(await next.count())await next.click();} if(disclosureCount){await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),{message:slug+' expanded'}).toBe(true);await page.screenshot({path:resolve(output,`${slug}-expanded.png`),fullPage,animations:'disabled'})}
   manifest.push({view:slug,disclosureCount,url:page.url(),viewport:page.viewportSize(),state:stateName,image,overflow,pageErrors:[...errors]});writeFileSync(resolve(output,'manifest.json'),JSON.stringify(manifest,null,2))
 }
 const go=async path=>{if(page.url()!=='about:blank')await page.evaluate(()=>sessionStorage.removeItem('fpp-pending-invite'));await page.goto('/#'+path)}
 const route=async(path,slug,stateName,fullPage=true)=>{await go(path);await capture(slug,stateName,fullPage);expect(new URL(page.url()).hash).toBe('#'+path);if(path.includes('/periodization')){await expect(page.locator('.management-layout')).toBeVisible();await expect(page.locator('h1')).toHaveCount(1)}}
 const entries=[
 ['/student/professionals','student-professionals'],['/student/professionals/add','student-add'],['/student/professionals/materials','student-materials'],
 ...['summary','training','history','relationship'].map(section=>[`/student/professionals/${PRO}?section=${section}`,`student-detail-${section}`,section==='history'?'empty execution history':undefined]),
 [`/student/professionals/${PRO}?section=training&material=${ASSIGNMENT}`,'student-material-preview'],['/invite/A1B2C3D4E5','invite-preview'],['/professional','professional-dashboard'],['/professional?view=attention','professional-dashboard-attention'],['/professional/insights','professional-insights','explicit empty insight list'],['/professional/profile','professional-profile'],['/professional/profile/edit','professional-profile-edit'],
 ['/professional/invites','professional-invites'],['/professional/invites?section=history','professional-invite-history'],['/professional/invites?section=requests','professional-requests'],['/professional/invites?section=create','professional-invite-create'],['/professional/invites?code=A1B2C3D4E5','professional-invite-detail'],['/professional/students','professional-students'],
 ...['summary','training','evolution','history','notes','relationship'].map(section=>[`/professional/students/${STUDENT}?section=${section}`,`professional-student-${section}`,section==='history'?'empty execution history':undefined]),
 [`/professional/students/${STUDENT}/plan`,'professional-student-plan'],[`/professional/students/${STUDENT}/plan/r/routine-a`,'professional-student-routine'],['/professional/requests/request-a','professional-request'],
 ['/professional/templates','professional-templates'],['/professional/templates/new','professional-template-create'],[`/professional/templates/${PROGRAM}`,'professional-template-detail'],[`/professional/templates/${PROGRAM}/edit`,'professional-template-edit'],
 ['/professional/periodization','professional-cycles','explicit empty cycle list'],[`/professional/students/${STUDENT}/periodization`,'professional-student-cycles','explicit empty student cycle list'],
 ['/console','console-overview'],['/console/users','console-users'],...['account','training','professional','experience'].map(section=>[`/console/users/${STUDENT}?section=${section}`,`console-user-${section}`,section==='experience'?'empty consented insight history':undefined]),
 ['/console/professionals','console-professionals'],['/console/community','console-community','explicit empty restriction list'],
 ...['overview','friction','funnels','workouts','retention','performance','support','alerts'].map(tab=>[`/console/insights?tab=${tab}`,`console-insights-${tab}`,'empty synthetic analytics sample']),
 ...['overview','queries','cron','storage','errors'].map(tab=>[`/console/system?tab=${tab}`,`console-system-${tab}`,'synthetic operational summary; empty tables']),
 ['/console/sprites','console-sprites','actual local sprite catalogue; viewport capture',false],['/console/support','console-support'],[`/console/support/${TICKET}`,'console-conversation'],['/console/faq','console-faq'],['/console/faq/new','console-faq-create'],['/console/faq/faq-a','console-faq-edit'],
 ['/console/laboratory','console-laboratory'],['/console/laboratory/menus','console-menus','actual isolated experiment catalogue; viewport capture',false],['/console/laboratory/players','console-players','actual isolated player catalogue; viewport capture',false],
 ]
 for(const [path,slug,stateName,fullPage] of entries)await route(path,slug,stateName,fullPage)
 for(const [alias,canonical] of [['/connect?code=A1B2C3D4E5','/student/professionals/add?code=A1B2C3D4E5'],['/professional-profile','/professional/profile'],['/professional/programs','/professional/templates'],['/professional/programs/new','/professional/templates/new'],[`/professional/programs/${PROGRAM}`,`/professional/templates/${PROGRAM}`],[`/professional/programs/${PROGRAM}/edit`,`/professional/templates/${PROGRAM}/edit`]]){
   await go(alias);await expect(page.locator('h1').first()).toBeVisible();expect([alias,canonical]).toContain(new URL(page.url()).hash.slice(1));manifest.push({alias,canonical,resolvedPath:new URL(page.url()).hash.slice(1),routeVerified:true})
 }
 await page.setViewportSize({width:320,height:780});await go(`/professional/students/${STUDENT}`);await page.getByRole('button',{name:`Ver perfil completo de ${name}`}).click();await expect(page.getByRole('dialog')).toBeVisible();await capture('student-expanded-320')
 await page.getByRole('button',{name:'Fechar',exact:true}).first().click()
 await go('/console');await page.getByRole('button',{name:/Notificações da plataforma/}).click();await expect(page.getByRole('dialog',{name:'Notificações da plataforma'})).toBeVisible();await page.getByRole('button',{name:'Gerenciar / Excluir',exact:true}).click();await capture('console-notifications-manage-320')
 await page.getByRole('button',{name:'Fechar notificações'}).click();await go('/console/sprites');await page.locator('.console-sprite-preview-link').first().click();await expect(page.locator('.console-prompt-modal')).toBeVisible();await capture('console-sprite-prompt-320','actual local prompt preview',false)
 writeFileSync(resolve(output,'manifest.json'),JSON.stringify(manifest,null,2))
})

test('professional cycle editors return to their management context', async ({page},testInfo) => {
 test.skip(testInfo.project.name!=='desktop-chromium','One explicit phone-width check')
 await page.setViewportSize({width:320,height:900})
 await page.emulateMedia({reducedMotion:'reduce'})
 await seed(page,{professional:true,roles:['professional'],rpc})
 const output=resolve(auditRoot,'320');mkdirSync(output,{recursive:true})
 for(const [path,back,slug] of [['/professional/periodization','/professional','cycle-editor'],[`/professional/students/${STUDENT}/periodization`,`/professional/students/${STUDENT}`,'student-cycle-editor']]){
  await page.goto('/#'+path)
  await page.getByRole('button',{name:'Novo ciclo',exact:true}).click()
  await expect(page.getByRole('textbox',{name:'Nome do ciclo',exact:true})).toBeVisible()
  await expect(page.locator('.management-layout')).toBeVisible()
  await expect(page.locator('h1')).toHaveCount(1)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  await page.screenshot({path:resolve(output,`${slug}.png`),fullPage:true,animations:'disabled'})
  await page.locator('.management-header .app-header-back').click()
  await expect.poll(()=>new URL(page.url()).hash).toBe('#'+back)
 }
})
