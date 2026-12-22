import { mkdir } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { seed, STUDENT } from './fixtures.test.js'

const screenshots = process.env.FPP_USABILITY_DIR || '../output/ux-management-2026-12-20'
const program = {id:'program',title:'Força e condicionamento',assignment_id:'assignment',version_id:'version',version_number:1,assigned_at:'2026-12-01T12:00:00Z'}
const students = [
  {student_user_id:STUDENT,display_name:'Ana Oliveira',avatar_ref:'avatar-21',relationship_created_at:'2026-10-10',current_program:program,last_activity_at:'2026-12-18',attention_reasons:[]},
  {student_user_id:'33333333-3333-4333-8333-333333333333',display_name:'Bruno Ferreira',relationship_created_at:'2026-12-10',current_program:null,last_activity_at:null,attention_reasons:[]},
  {student_user_id:'44444444-4444-4444-8444-444444444444',display_name:'Camila Santos',relationship_created_at:'2026-11-01',current_program:{...program,title:'Mobilidade e força'},last_activity_at:'2026-12-17',attention_reasons:['draft']},
]

async function capture(page, name, ready) {
  await mkdir(screenshots, {recursive:true})
  for(const width of [320,390,1440]) {
    await page.setViewportSize({width,height:960})
    await page.evaluate(()=>window.scrollTo(0,0))
    await expect(ready).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${name} fits ${width}px`).toBe(true)
    await page.screenshot({path:`${screenshots}/${name}-${width}.png`,fullPage:true,animations:'disabled'})
  }
}

test('student directory keeps filter, profile and task navigation usable across screen sizes',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await seed(page,{professional:true,rpc:{
    professional_students_page:args=>{const items=args.p_status==='without_program'?students.filter(student=>!student.current_program):students;return {items,total:items.length,offset:0,has_more:false}},
    professional_client_detail:[{student_user_id:STUDENT,display_name:'Ana Oliveira',avatar_ref:'avatar-21',relationship_created_at:'2026-10-10',profile:{heightCm:176,startWeight:68.5,birthDate:'1992-10-10',preferredWorkoutMinutes:45},assignments:[{id:'assignment',version_id:'version',program_title:program.title,status:'active',is_selected:true,created_at:'2026-12-01'}]}],
    professional_executions_page:{items:[],total:0,offset:0,has_more:false},
    get_professional_insights_context:{items:[],total:0,hasMore:false},
  }})
  await page.goto('/#/professional/students')
  await expect(page.locator('.professional-student-row')).toHaveCount(3)
  await capture(page,'students',page.getByRole('heading',{name:'Meus alunos',exact:true}))
  await page.getByRole('button',{name:'Sem plano',exact:true}).click()
  await expect(page.locator('.professional-student-row')).toHaveCount(1)
  await expect(page.locator('.professional-student-list')).toContainText('Bruno Ferreira')
  await page.getByRole('button',{name:'Ativos',exact:true}).click()
  await page.getByRole('link',{name:'Abrir perfil de Ana Oliveira'}).click()
  await expect(page.getByRole('region',{name:'Resumo de Ana Oliveira'})).toBeVisible()
  await expect(page.locator('.professional-student-overview')).toContainText(program.title)
  await capture(page,'student-profile',page.getByRole('heading',{name:'Ana Oliveira',level:1,exact:true}))
  await page.locator('.student-task-grid a').filter({hasText:'Anotações privadas'}).click()
  await expect(page.getByLabel('Nova anotação privada')).toBeVisible()
  await expect(page.locator('.professional-student-overview')).toHaveCount(0)
})

test('invites distinguish reusable code from filtered history and selected sharing actions',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await seed(page,{professional:true,rpc:{professional_invites:[
    {id:'personal',code:'FABIANOSCHMITS',is_personal:true,status:'pending',is_custom:true},
    {id:'pending',code:'PENDING01',is_personal:false,status:'pending',created_at:'2026-12-18T12:00:00Z'},
    {id:'used',code:'USED0001',is_personal:false,status:'active',is_used:true,used_by_name:'Ana Oliveira',used_at:'2026-12-15T12:00:00Z',created_at:'2026-12-14T12:00:00Z'},
    {id:'revoked',code:'REVOKED01',is_personal:false,status:'revoked',created_at:'2026-12-12T12:00:00Z'},
  ],professional_link_requests_page:{items:[
    {id:'request-pending',student_user_id:STUDENT,display_name:'Ana Oliveira',status:'pending',created_at:'2026-12-18T12:00:00Z'},
  ],total:1},professional_link_requests:(_args,{request,userId})=>{
    const query=new URL(request.url()).searchParams
    expect(query.get('professional_user_id')).toBe(`eq.${userId}`)
    expect(query.get('status')).toBe('neq.pending')
    expect(query.get('order')).toBe('resolved_at.desc,id.desc')
    expect(query.get('limit')).toBe('21')
    return [{id:'request-accepted'}]
  },professional_link_request_detail:args=>args.p_request_id==='request-accepted'?{id:'request-accepted',student_user_id:STUDENT,display_name:'Bruno Ferreira',status:'accepted',created_at:'2026-12-15T12:00:00Z',resolved_at:'2026-12-16T12:00:00Z'}:{id:'request-pending',student_user_id:STUDENT,display_name:'Ana Oliveira',status:'pending',created_at:'2026-12-18T12:00:00Z'}}})
  await page.goto('/#/professional/invites')
  await expect(page.locator('.management-invite')).toHaveCount(0)
  await expect(page.getByRole('img',{name:'QR code do convite'})).toBeVisible()
  await capture(page,'invites',page.getByRole('heading',{name:'Convites',exact:true}))
  await page.getByRole('link',{name:'Gerenciar convites',exact:true}).click()
  await expect(page.locator('.management-invite')).toHaveCount(3)
  await capture(page,'invite-history',page.getByRole('heading',{name:'Convites individuais',exact:true}))
  await page.getByRole('button',{name:'Utilizados (1)',exact:true}).click()
  await expect(page).toHaveURL(/status=used/)
  await expect(page.locator('.management-invite')).toHaveCount(1)
  await expect(page.locator('.management-invite')).toContainText('USED0001')
  await page.goto('/#/professional/invites?section=result&code=PENDING01')
  await expect(page.locator('.management-invite details')).toHaveAttribute('open','')
  await expect(page.getByRole('button',{name:'Copiar link',exact:true})).toBeVisible()
  await capture(page,'invite-selected',page.getByRole('heading',{name:'Compartilhar convite',exact:true}))
  await page.goto('/#/professional/invites?section=requests')
  await expect(page.locator('.invite-request-card')).toHaveCount(1)
  await expect(page.locator('.invite-request-card')).toContainText('Ana Oliveira')
  await capture(page,'invite-requests',page.getByRole('heading',{name:'Solicitações recebidas',exact:true}))
  await page.getByRole('link',{name:'Ver solicitação de Ana Oliveira'}).click()
  await expect(page.getByRole('button',{name:'Aceitar',exact:true})).toBeVisible()
  await capture(page,'invite-request-detail',page.getByRole('heading',{name:'Solicitação de vínculo',exact:true}))
  await page.goto('/#/professional/invites?section=requests&requestStatus=history')
  await expect(page.locator('.invite-request-card')).toContainText('Bruno Ferreira')
  await expect(page.locator('.invite-request-card')).not.toContainText('Ana Oliveira')
  await capture(page,'invite-request-history',page.getByRole('heading',{name:'Histórico de solicitações',exact:true}))
  await page.getByRole('link',{name:'Ver solicitação de Bruno Ferreira'}).click()
  await expect(page.getByRole('button',{name:'Aceitar',exact:true})).toHaveCount(0)
  await expect(page.getByText('Respondido em 16 de dez. de 2026',{exact:true})).toBeVisible()
  await page.getByRole('link',{name:'Voltar às solicitações',exact:true}).click()
  await expect(page).toHaveURL(/requestStatus=history/)
  await expect(page.locator('.invite-request-card')).toContainText('Bruno Ferreira')
})

test('mobile student actions preserve the directory, plan return and history filters',async({page})=>{
  await page.setViewportSize({width:320,height:740})
  await page.emulateMedia({reducedMotion:'reduce'})
  await seed(page,{professional:true,rpc:{
    professional_students_page:{items:[students[0]],total:1,offset:0,has_more:false},
    professional_client_detail:[{student_user_id:STUDENT,display_name:'Ana Oliveira',relationship_created_at:'2026-10-10',assignments:[],executions:[],profile:{}}],
    professional_executions_page:{items:[],total:0,offset:0,has_more:false},
    professional_plan_drafts:[],
    get_professional_insights_context:{items:[],total:0,hasMore:false},
  }})
  const entry='/professional/students?q=Ana&status=active'
  await page.goto('/#'+entry)
  const shortcuts=page.locator('.roster-shortcuts')
  await shortcuts.locator('a[href*="section=history"]').click()
  await expect(page.locator('.student-workspace .student-task-grid [aria-current=page]')).toContainText('Histórico')
  await page.locator('.student-workspace .app-header-back').click()
  await expect(page).toHaveURL(url=>url.hash==='#'+entry)
  await expect(page.getByLabel('Buscar aluno')).toHaveValue('Ana')
  await page.getByRole('link',{name:'Abrir perfil de Ana Oliveira'}).click()
  await expect(page.locator('.student-plan-links a')).toHaveCount(1)
  await page.locator('.student-plan-links a').click()
  await expect(page.locator('.student-plan-start')).toBeVisible()
  await page.locator('.app-header-back').click()
  await expect(page.locator('.professional-student-overview')).toBeVisible()
  await page.locator('#tabbar [data-tab-key="ps-history"]').click()
  const filters=page.locator('#student-history-filters')
  await expect(filters).toBeHidden()
  await page.locator('[aria-controls="student-history-filters"]').click()
  await filters.locator('select').selectOption('completed')
  await expect(page).toHaveURL(/historyStatus=completed/)
  await page.getByRole('button',{name:'Limpar filtros',exact:true}).click()
  await expect(filters.locator('select')).toHaveValue('all')
  await expect(page).not.toHaveURL(/historyStatus=/)
  const menuAction=async label=>{
    await page.locator('.management-header .app-header-action button').click()
    await page.getByRole('dialog').getByRole('button',{name:label,exact:true}).click()
  }
  await menuAction('Anotações privadas')
  await expect(page.getByLabel('Nova anotação privada')).toBeVisible()
  await menuAction('Vínculo')
  await expect(page).toHaveURL(/section=relationship/)
  await menuAction('Trocar aluno')
  await expect(page).toHaveURL(url=>url.hash==='#'+entry)
  await expect(page.getByLabel('Buscar aluno')).toHaveValue('Ana')
})
