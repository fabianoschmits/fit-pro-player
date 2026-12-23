import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { seed, stateFixture, USER, STUDENT } from './fixtures.test.js'

const PRO='77777777-7777-4777-8777-777777777777', PROGRAM='33333333-3333-4333-8333-333333333333', VERSION='44444444-4444-4444-8444-444444444444', ASSIGNMENT='55555555-5555-4555-8555-555555555555'
const stamp='2026-12-20T12:00:00Z', name='Ana Oliveira', plan={monday:[{exerciseId:'0025',sets:3,reps:10,load:25,rest:90}],wednesday:[{exerciseId:'0025',sets:3,reps:8,load:30,rest:90}]}
const program={id:PROGRAM,professional_user_id:USER,title:'Força e condicionamento',description:'Progressão individual com atenção à técnica.',archived:false,workout_count:2,student_count:3,weekly_plan:plan}
const version={id:VERSION,program_id:PROGRAM,version_number:2,weekly_plan:plan,published_at:stamp}
const person={professional_user_id:PRO,relationship_id:'relationship',professional_name:'Marina Costa',bio:'Acompanhamento individual de força e condicionamento.',specialties:['musculação','condicionamento físico'],city_region:'São Paulo e online',registration_type:'CREF',registration_number:'012345-G/SP',verification_status:'verified',linked_at:stamp,received_count:1,active_program_title:program.title,latest_plan_title:program.title,latest_version_number:2}
const material={assignment_id:ASSIGNMENT,library_plan_id:'received-plan',program_id:PROGRAM,version_id:VERSION,title:program.title,status:'active',version_number:2,assigned_at:stamp,published_at:stamp,weekly_plan:plan}
const baseState=stateFixture()
const draft={id:'plan-draft',student_id:STUDENT,relationship_id:'fixture-cycle',title:program.title,revision:2,sent_revision:1,updated_at:stamp,workspace:{...baseState,routines:[{id:'routine-a',name:'Treino A',emoji:'dumbbell',ex:[{id:'0025',sets:3,reps:10,weight:25,rest:90}]}],week:{1:'routine-a',3:'routine-a'}}}
const students=[
 {student_user_id:STUDENT,display_name:name,avatar_ref:'avatar-21',relationship_created_at:stamp,current_program:{...program,version_number:2},last_activity_at:stamp,attention_reasons:['draft']},
 {student_user_id:'33333333-3333-4333-8333-333333333333',display_name:'Bruno Ferreira',relationship_created_at:stamp,current_program:null,last_activity_at:null,attention_reasons:['no_program']},
 {student_user_id:'44444444-4444-4444-8444-444444444444',display_name:'Camila Santos',relationship_created_at:stamp,current_program:{...program,title:'Mobilidade e força',version_number:1},last_activity_at:stamp,attention_reasons:[]},
]
const request={id:'request-a',student_user_id:'66666666-6666-4666-8666-666666666666',professional_user_id:USER,display_name:'Daniel Lima',status:'pending',created_at:stamp}
const rpc={
 professional_dashboard_summary:{active_students:3,attention_students:2,today_workouts:1,active_programs:1,pending_invites:1,today:[{student_user_id:STUDENT,display_name:name,workout_title:'Treino A',status:'scheduled'}],recent_activity:[]},
 professional_students_page:args=>{const items=args.p_status==='without_program'?students.filter(s=>!s.current_program):args.p_status==='attention'?students.filter(s=>s.attention_reasons.length):students;return{items,total:items.length,offset:0,has_more:false}},
 professional_programs_page:{items:[program],total:1,offset:0,has_more:false},programs:[program],program_versions:[version],professional_plan_drafts:[draft],
 professional_profiles:{user_id:USER,professional_name:'Marina Costa',bio:person.bio,specialties:person.specialties,city_region:person.city_region,registration_type:'CREF',registration_number:'012345-G/SP',verification_status:'verified'},
 professional_client_detail:[{student_user_id:STUDENT,display_name:name,avatar_ref:'avatar-21',relationship_created_at:stamp,assignments:[{id:ASSIGNMENT,version_id:VERSION,program_title:program.title,status:'active',is_selected:true,created_at:stamp}],executions:[{id:'exec-a',day_key:'monday',status:'completed',started_at:stamp,completed_at:stamp}],profile:{heightCm:168,birthDate:'1994-05-10',sex:'female',goal:'build_muscle',experience:'intermediate',startWeight:64},weight_history:[{id:'weight-a',measured_on:'2026-12-10',weight_kg:64}],measurements:[{id:'measure-a',measured_on:'2026-12-10',measurements_cm:{chest:92},note:'Referência'}]}],
 professional_client_summaries:[{student_user_id:STUDENT,display_name:name,relationship_created_at:stamp}],professional_student_note:{body:'Prefere treinar pela manhã.',updated_at:stamp},list_professional_student_notes:[{id:'note-a',body:'Prefere treinar pela manhã. Revisar carga do agachamento.',created_at:stamp}],professional_executions_page:{items:[{id:'exec-a',day_key:'monday',status:'completed',started_at:stamp,completed_at:stamp}],total:1,offset:0,has_more:false},
 professional_link_requests_page:{items:[request],total:1},professional_link_request_detail:request,professional_link_requests:[],
 professional_invites:[{id:'personal',code:'MARINACOSTA',status:'pending',kind:'code',is_personal:true,is_custom:true,created_at:stamp},{id:'generated',code:'A1B2C3D4E5',status:'pending',kind:'code',is_personal:false,created_at:stamp},{id:'used',code:'USED0001',status:'active',is_used:true,used_by_name:name,used_at:stamp,created_at:stamp},{id:'revoked',code:'REVOKED01',status:'revoked',kind:'code',is_personal:false,created_at:stamp}],
 athlete_plan_library_page:{items:[{id:'received-plan',source_type:'professional',title:program.title,professional_name:person.professional_name,version,available:true,created_at:stamp,plan_update:true}],total:1,selectedId:null},
 student_professional_cards:[person],student_link_requests:[{id:'student-request',professional_user_id:'88888888-8888-4888-8888-888888888888',professional_name:'Rafael Souza',status:'pending',created_at:stamp}],
 student_professional_detail:[{professional:person,relationship:{id:'relationship',status:'active',linked_at:stamp},materials:[material],executions:[{id:'exec-a',day_key:'monday',status:'completed',started_at:stamp,completed_at:stamp}]}],
 preview_professional_invite:[person],student_program_overview:{assignment:{id:ASSIGNMENT},program:{title:program.title},professional:{id:PRO,name:person.professional_name},version:{id:VERSION,versionNumber:2,weeklyPlan:plan,publishedAt:stamp},executions:[]},
 get_professional_insights_context:{items:[],total:0,hasMore:false},training_cycles_context:[],program_assignments:[],
}
const out=resolve(process.env.FPP_REDESIGN_SHOTS || '../../screenshots-redesign');mkdirSync(out,{recursive:true})
async function shot(page,file){
 await expect(page.locator('.management-content .fpp-skeleton,.fi-skeleton')).toHaveCount(0)
 await expect(page.locator('h1').first()).toBeVisible()
 await page.waitForTimeout(250)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),file).toBe(true)
 await page.screenshot({path:resolve(out,file),fullPage:true,animations:'disabled'})
}
async function go(page,path){await page.evaluate(()=>sessionStorage.removeItem('fpp-pending-invite')).catch(()=>{});await page.goto('/#'+path)}

test('redesign professional screenshots',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='desktop-chromium','explicit viewports');test.setTimeout(240000)
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'})
 await seed(page,{professional:true,rpc})
 const routes=[
  ['/professional','01-profissional-hoje-mobile-escuro.png'],
  ['/professional/students','02-profissional-alunos-mobile-escuro.png'],
  ['/professional/invites','03-profissional-convidar-mobile-escuro.png'],
  ['/professional/invites?section=requests','04-profissional-pedidos-mobile-escuro.png'],
  [`/professional/students/${STUDENT}`,'05-gerenciar-aluno-resumo-mobile-escuro.png'],
  [`/professional/students/${STUDENT}?section=training`,'06-gerenciar-aluno-treino-mobile-escuro.png'],
  [`/professional/students/${STUDENT}?section=evolution`,'07-gerenciar-aluno-progresso-mobile-escuro.png'],
  [`/professional/students/${STUDENT}?section=history`,'08-gerenciar-aluno-historico-mobile-escuro.png'],
  [`/professional/students/${STUDENT}?section=notes`,'09-gerenciar-aluno-notas-mobile-escuro.png'],
  [`/professional/students/${STUDENT}/plan`,'10-editor-plano-mobile-escuro.png'],
  ['/professional/templates','12-modelos-mobile-escuro.png'],
  ['/professional/profile','13-perfil-profissional-mobile-escuro.png'],
  ['/professional/insights','14-acompanhamento-mobile-escuro.png'],
  ['/professional/periodization','15-ciclos-mobile-escuro.png'],
 ]
 for(const [path,file] of routes){await go(page,path);await shot(page,file)}
 await go(page,`/professional/students/${STUDENT}/plan?view=review`);await shot(page,'11-revisao-envio-plano-mobile-escuro.png')
 await page.setViewportSize({width:1440,height:960})
 for(const [path,file] of [['/professional','28-profissional-hoje-desktop-escuro.png'],['/professional/students','29-profissional-alunos-desktop-escuro.png'],[`/professional/students/${STUDENT}`,'31-gerenciar-aluno-desktop-escuro.png']]){await go(page,path);await shot(page,file)}
})

test('redesign student screenshots',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='desktop-chromium','explicit viewports');test.setTimeout(240000)
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'})
 await seed(page,{authenticated:true,rpc})
 const routes=[
  ['/student/professionals','16-aluno-meus-profissionais-mobile-escuro.png'],
  ['/student/professionals/add?code=A1B2C3D4E5','17-aluno-adicionar-convite-mobile-escuro.png'],
  [`/student/professionals/${PRO}?section=plan`,'18-aluno-detalhe-plano-mobile-escuro.png'],
  [`/student/professionals/${PRO}?section=followup`,'19-aluno-detalhe-acompanhamento-mobile-escuro.png'],
  [`/student/professionals/${PRO}?section=profile`,'20-aluno-detalhe-perfil-vinculo-mobile-escuro.png'],
  ['/student/professionals/materials','21-aluno-planos-recebidos-mobile-escuro.png'],
 ]
 for(const [path,file] of routes){await go(page,path);await shot(page,file)}
 await page.setViewportSize({width:1440,height:960});await go(page,'/student/professionals');await shot(page,'30-aluno-meus-profissionais-desktop-escuro.png')
})

test('redesign empty and light screenshots',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='desktop-chromium','explicit viewports');test.setTimeout(240000)
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'})
 await seed(page,{authenticated:true,rpc:{...rpc,student_professional_cards:[],student_link_requests:[],athlete_plan_library_page:{items:[],total:0}}})
 await go(page,'/student/professionals');await shot(page,'22-aluno-estado-vazio-mobile-escuro.png')
})

test('redesign light theme screenshots',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='desktop-chromium','explicit viewports');test.setTimeout(240000)
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'})
 const state={...stateFixture(),theme:'light'}
 await seed(page,{professional:true,state,rpc})
 for(const [path,file] of [['/professional','24-profissional-hoje-mobile-claro.png'],['/professional/students','25-profissional-alunos-mobile-claro.png'],[`/professional/students/${STUDENT}`,'27-gerenciar-aluno-mobile-claro.png'],['/student/professionals','26-aluno-meus-profissionais-mobile-claro.png']]){await go(page,path);await shot(page,file)}
})

test('redesign professional empty students',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='desktop-chromium','explicit viewports')
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'})
 await seed(page,{professional:true,rpc:{...rpc,professional_students_page:{items:[],total:0,offset:0,has_more:false},professional_dashboard_summary:{active_students:0,attention_students:0,today_workouts:0,active_programs:0,pending_invites:0,today:[],recent_activity:[]},professional_link_requests_page:{items:[],total:0}}})
 await go(page,'/professional/students');await shot(page,'23-profissional-alunos-vazio-mobile-escuro.png')
})
