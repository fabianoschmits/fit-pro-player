import { test, expect } from '@playwright/test'
import { seed } from './fixtures.test.js'

const PRO='77777777-7777-4777-8777-777777777777'
const stamp='2026-12-01T12:00:00Z'
const name='Ana Carolina de Oliveira e Silva'
const plan={monday:[{exerciseId:'0025',sets:3,reps:10,load:20,rest:90}]}
const people=[name,'Bruno Reis','Carla Souza','Daniel Lima'].map((professional_name,index)=>({professional_user_id:index?`77777777-7777-4777-8777-77777777777${index}`:PRO,professional_name,relationship_id:`relationship-${index}`,specialties:['musculação','condicionamento físico'],received_count:1,linked_at:stamp,verification_status:'verified'}))
const material={assignment_id:'assignment',library_plan_id:'received-plan',program_id:'program',version_id:'version',title:'Força e condicionamento',status:'active',version_number:2,assigned_at:stamp,weekly_plan:plan}
const rpc={
 student_professional_cards:people,student_link_requests:[],
 student_professional_detail:args=>[{professional:people.find(person=>person.professional_user_id===args.p_professional_user_id),relationship:{id:'relationship',status:'active',linked_at:stamp},materials:[material,{...material,assignment_id:'previous-assignment',title:'Plano anterior',status:'replaced',version_number:1,assigned_at:'2026-11-01T12:00:00Z'}],executions:[]}],
 athlete_plan_library_page:{items:[{id:'received-plan',source_type:'professional',title:material.title,professional_name:name,available:true,created_at:stamp,version:{id:'version',version_number:2,weekly_plan:plan}}],total:1,selectedId:null},
 preview_professional_invite:args=>args.p_code==='BAD'?[]:[{...people[0],bio:'Acompanhamento de força com progressão individual.'}],
}

async function screenshot(page,testInfo,screen) {
 await expect(page.locator('.management-content .fpp-skeleton')).toHaveCount(0)
 const width=page.viewportSize().width
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),screen).toBe(true)
 await page.screenshot({path:testInfo.outputPath(`${screen}-${width}.png`),fullPage:true,animations:'disabled'})
}

test.beforeEach(async({page})=>{await page.emulateMedia({reducedMotion:'reduce'})})

test('student links a professional after reviewing the invite on a phone',async({page},testInfo)=>{
 const errors=[],requests=[]
 page.on('pageerror',error=>errors.push(error.message))
 await seed(page,{authenticated:true,rpc:{...rpc,student_link_requests:()=>requests,request_professional_link:_args=>{requests.push({id:'request',professional_user_id:PRO,professional_name:name,status:'pending',created_at:stamp});return requests[0]}}})
 await page.goto('/#/student/professionals/add')
 await page.locator('#student-invite-code').fill('AB-12')
 await page.getByRole('button',{name:'Continuar',exact:true}).click()
 for(const width of [320,390,430]) {
  await page.setViewportSize({width,height:844})
  const action=page.getByRole('button',{name:'Solicitar vínculo',exact:true})
  await expect(action).toBeVisible()
  expect((await action.boundingBox()).y+(await action.boundingBox()).height).toBeLessThan(844)
  await expect(page.locator('.student-phone-code-editor')).not.toHaveAttribute('open','')
  await screenshot(page,testInfo,'invite-preview')
 }
 await page.getByRole('button',{name:'Solicitar vínculo',exact:true}).click()
 await expect(page).toHaveURL(/request=pending/)
 await expect(page.locator('.student-phone-pending')).toContainText('Aguardando resposta')
 await screenshot(page,testInfo,'request-pending')
 expect(requests).toHaveLength(1)
 expect(errors).toEqual([])
})

test('student finds a professional and opens one received plan without changing the active plan',async({page},testInfo)=>{
 const errors=[],mutations=[]
 page.on('pageerror',error=>errors.push(error.message))
 await seed(page,{authenticated:true,rpc:{...rpc,apply_library_plan:args=>{mutations.push(args);return true},revoke_professional_relationship:args=>{mutations.push(args);return true}}})
 await page.setViewportSize({width:390,height:844})
 await page.goto('/#/student/professionals')
 await expect(page.locator('.student-coach-training > .coach-card')).toHaveCount(2)
 await expect(page.locator('.student-coach-person.coach-card')).toHaveCount(4)
 await expect(page.locator('.management-person-link')).toHaveCount(4)
 await screenshot(page,testInfo,'professional-directory')
 await page.getByRole('searchbox',{name:'Buscar por nome ou especialidade',exact:true}).fill('Carla')
 await expect(page.locator('.management-person-link')).toHaveCount(1)
 await expect(page.locator('.management-person-link')).toContainText('Carla Souza')
 await page.getByRole('searchbox',{name:'Buscar por nome ou especialidade',exact:true}).fill('')
 await page.locator('.management-person-link').filter({hasText:name}).click()
 await expect(page.locator('.student-phone-latest-plan')).toContainText(material.title)
 await expect(page.locator('.plan-library-review')).toHaveCount(0)
 for(const width of [320,390,430]) {await page.setViewportSize({width,height:844});await screenshot(page,testInfo,'professional-summary')}
 await page.getByRole('link',{name:'Revisar plano',exact:true}).click()
 await expect(page).toHaveURL(/section=plan&material=assignment/)
 await expect(page.locator('.plan-library-review')).toBeVisible()
 await screenshot(page,testInfo,'received-plan-detail')
 await page.locator('.student-phone-back-link').click()
 await expect(page.locator('.student-phone-material-row')).toHaveCount(2)
 await screenshot(page,testInfo,'professional-plan-list')
 await page.getByRole('navigation',{name:'Detalhe do profissional'}).getByRole('link',{name:'Acompanhamento',exact:true}).click()
 await screenshot(page,testInfo,'professional-history')
 await page.getByRole('navigation',{name:'Detalhe do profissional'}).getByRole('link',{name:'Perfil e vínculo',exact:true}).click()
 await page.getByRole('button',{name:'Desvincular',exact:true}).click()
 await page.getByRole('button',{name:'Cancelar',exact:true}).click()
 await page.goto('/#/student/professionals/materials')
 const received=page.locator('.professional-received-plan')
 await expect(received).toHaveCount(1)
 await screenshot(page,testInfo,'received-materials')
 await received.locator(':scope > summary').click()
 await expect(received.locator('.plan-library-review')).toBeVisible()
 await screenshot(page,testInfo,'received-materials-open')
 expect(mutations).toEqual([])
 expect(errors).toEqual([])
})

test('invalid invite can be corrected and a direct invite keeps code editing usable',async({page},testInfo)=>{
 await seed(page,{authenticated:true,rpc})
 await page.setViewportSize({width:320,height:844})
 await page.goto('/#/student/professionals/add')
 await page.locator('#student-invite-code').fill('BAD')
 await page.getByRole('button',{name:'Continuar',exact:true}).click()
 await expect(page.getByRole('alert')).toContainText('Convite inválido ou expirado.')
 await expect(page.locator('#student-invite-code')).toHaveAttribute('aria-invalid','true')
 await screenshot(page,testInfo,'invalid-invite')
 await page.locator('#student-invite-code').fill('AB12')
 await page.getByRole('button',{name:'Continuar',exact:true}).click()
 await expect(page.locator('.student-phone-invite-preview')).toContainText(name)
 await page.goto('/#/invite/AB12')
 await expect(page.getByRole('button',{name:'Solicitar vínculo',exact:true})).toBeVisible()
 await page.locator('.student-phone-code-editor > summary').click()
 await page.locator('#student-invite-code').fill('AB34')
 await expect(page.locator('#student-invite-code')).toBeFocused()
 await expect(page.locator('#student-invite-code')).toHaveValue('AB34')
 await page.getByRole('button',{name:'Continuar',exact:true}).click()
 await expect(page.getByRole('button',{name:'Solicitar vínculo',exact:true})).toBeVisible()
})
