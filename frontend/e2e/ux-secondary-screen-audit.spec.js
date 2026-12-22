import { test, expect } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { seed, stateFixture, USER, STUDENT } from './fixtures.test.js'

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
const output = path.resolve(process.env.FPP_UX_SECONDARY_OUTPUT || '../output/ux-management-2026-12-20/secondary-audit')
const photo = fs.readFileSync(new URL('../src/assets/avatars/avatar-80.webp', import.meta.url))
const ticketId = '99999999-9999-4999-8999-999999999999'
const postId = '11111111-1111-4111-8111-000000000001'
const peer = { id: STUDENT, display_name: 'Bruno com nome e sobrenomes extensos', avatar_ref: 'avatar-05' }
const own = { id: USER, display_name: 'Pessoa Teste', avatar_ref: 'avatar-27' }
const comment = { id: 'comment-1', post_id: postId, author_id: STUDENT, author: peer, body: 'Uma conversa sobre o treino de hoje.', created_at: '2026-10-25T18:00:00Z', likes: [] }
const posts = [STUDENT, USER].map((author, index) => ({ id: index ? '11111111-1111-4111-8111-000000000002' : postId, author_id: author, author: author === USER ? own : peer, image_path: `${author}/photo.jpg`, caption: 'Treino concluído com foco na técnica.', created_at: '2026-10-25T18:00:00Z', comments_disabled: false, likes: [], comments: index ? [] : [comment] }))
const pageErrors = new WeakMap()
test.beforeEach(({ page }) => { const errors = []; pageErrors.set(page, errors); page.on('pageerror', error => errors.push(error.message)) })
test.afterEach(({ page }) => { expect(pageErrors.get(page)).toEqual([]) })

async function shrinkViewport(page, height) {
  await page.evaluate(value => { Object.defineProperty(window.visualViewport, 'height', { configurable: true, value }); window.visualViewport.dispatchEvent(new Event('resize')) }, height)
  await expect.poll(() => page.locator('.community-overlay').last().evaluate(el => { const box = el.getBoundingClientRect(); return box.top >= -1 && box.bottom <= window.visualViewport.height + 1 })).toBe(true)
}

async function setup(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seed(page, { authenticated: true, rpc: {
    support_list_faq: [{ article_id: 'faq-1', question: 'Como organizar meu primeiro treino?', answer: 'Abra Plano, escolha uma rotina e ajuste os exercícios conforme sua orientação profissional.', category_slug: 'question', category_label: 'Dúvida' }],
    support_list_my_tickets: [{ ticket_id: ticketId, subject: 'Preciso de ajuda para organizar meu plano', category_label: 'Dúvida', status: 'answered', updated_at: '2026-10-25T18:00:00Z' }],
    support_ticket_detail: { ticket: { id: ticketId, subject: 'Preciso de ajuda para organizar meu plano', status: 'answered' }, category: { slug: 'question', label: 'Dúvida' }, messages: [{ id: 'support-message', author_kind: 'admin', body: 'Podemos ajudar você a organizar sua semana de treinos.', created_at: '2026-10-25T18:00:00Z' }] },
    community_posts: (_args, { request }) => { const id = new URL(request.url()).searchParams.get('author_id')?.replace('eq.', ''); return id ? posts.filter(post => post.author_id === id) : posts },
    community_notifications: [{ id: 'notification-1', actor: peer, type: 'comment', post_id: postId, read_at: '2026-10-25T18:00:00Z' }],
    community_message_inbox: [{ peer_id: STUDENT, display_name: peer.display_name, avatar_ref: peer.avatar_ref, body: 'Vamos treinar hoje?', created_at: '2026-10-25T18:00:00Z', unread_count: 1 }],
    community_message_history: [{ id: 'message-1', sender_id: USER, recipient_id: STUDENT, body: 'Mensagem enviada que precisa manter espaço para o menu de ações.', created_at: '2026-10-25T18:00:00Z' }],
    community_read_messages: null,
  } })
  await page.route('**/rest/v1/profiles?*', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify(new URL(route.request().url()).searchParams.get('id') === `eq.${USER}` ? own : peer) }))
  await page.route('https://fitpp-test.supabase.co/storage/**', route => route.fulfill({ contentType: 'image/webp', body: photo }))
}

async function capture(page, name, ready, { fullPage = true } = {}) {
  await expect(ready).toBeVisible()
  const socialDialog = page.locator('.community-overlay:not([inert]) [role="dialog"]').last()
  if (await socialDialog.isVisible()) await expect.poll(() => socialDialog.evaluate(element => {
    const box = element.getBoundingClientRect(), viewport = window.visualViewport
    return box.top >= (viewport?.offsetTop || 0) - 1 && box.bottom <= (viewport?.offsetTop || 0) + (viewport?.height || innerHeight) + 1
  }), { message: `${name}: dialog transition settled within the visible viewport` }).toBe(true)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), { message: name }).toBe(true)
  const back=page.locator('.auth-fullscreen .fpp-journey__back').first(), close=page.locator('.auth-fullscreen .modal-explicit-close').first()
  if(await back.isVisible() && await close.isVisible()){
    const a=await back.boundingBox(),b=await close.boundingBox()
    expect(a.x+a.width<=b.x || b.x+b.width<=a.x || a.y+a.height<=b.y || b.y+b.height<=a.y, name+' back and close overlap').toBe(true)
  }
  fs.mkdirSync(output, { recursive: true })
  await page.screenshot({ path: path.join(output, `${name}.png`), fullPage, animations: 'disabled' })
}

for (const auditWidth of [390,1440]) test(`account support and social audit at ${auditWidth}`, async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message))
  await setup(page)
  await page.setViewportSize({width:auditWidth,height:960})
  const routes = [
    ['/account', '.more-account-card'], ['/personal-data', '.personal-fields'], ['/settings?section=appearance', '.swatches'],
    ['/settings?section=preferences', '#settings-preferences .sect-b'], ['/settings?section=training', '#settings-training .sect-b'],
    ['/settings?section=notifications', '.notification-settings .sect-b'], ['/settings?section=data', '#settings-data .sect-b'], ['/settings?section=diagnostics', '.offline-controls'],
    ['/privacy-settings', '.privacy-controls'], ['/privacy', '.privacy-page h1'], ['/terms', '.privacy-page h1'], ['/data-rights', '.privacy-page h1'],
    ['/support', '.support-faq-item'], ['/support/tickets', '.ticket-chat-row'], ['/support/tickets/new', '.support-form'],
    [`/support/tickets/${ticketId}`, '.chat-bubble'], ['/community', '.community-post'], ['/community/profile', '.community-profile-heading'],
    [`/community/user/${STUDENT}`, '.community-profile-heading'], ['/community/messages', '.dm-inbox-row'], [`/community/messages/${STUDENT}`, '.chat-bubble'],
  ]
  for (const [route, ready] of routes) {
    await page.goto('/#' + route)
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#' + route)
    await capture(page, route.replaceAll('/', '-').replace(/[?=&]/g, '-').slice(1) + '-' + auditWidth, page.locator(ready).first(), { fullPage: !route.includes(ticketId) && !route.includes(`/messages/${STUDENT}`) })
  }
  await page.goto('/#/more'); await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/account'); await expect(page.locator('.more-account-card')).toBeVisible()
  await page.goto('/#/settings'); await page.getByRole('button', { name: 'Dicas e instalação', exact: true }).click()
  await capture(page, 'settings-installation-'+auditWidth, page.locator('.pwa-install-guide'))
  expect(errors).toEqual([])
})

test('social dialogs and support composer retain readable controls at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 }); await setup(page)
  await page.goto('/#/support/tickets/new')
  await capture(page, 'support-composer-320', page.locator('.support-diagnostics-consent'))
  await expect(page.locator('.support-diagnostics-consent')).toHaveCSS('display', 'flex')
  await page.goto('/#/community')
  await page.getByRole('button', { name: 'Abrir comentários', exact: true }).first().click()
  await expect(page.locator('#tabbar .corner-nav-main')).toBeHidden()
  await capture(page, 'community-comments-320', page.locator('.community-comments-sheet'), { fullPage: false })
  await expect(page.locator('.community-comment-form textarea')).toHaveCSS('font-size', '16px')
  expect(await page.locator('.community-comment-actions button,.community-comment-more').evaluateAll(nodes => nodes.every(node => node.getBoundingClientRect().height >= 44))).toBe(true)
  await shrinkViewport(page, 420)
  await expect(page.locator('.community-comment-form')).toBeInViewport()
  await capture(page, 'community-comments-keyboard-320', page.locator('.community-comment-form'), { fullPage: false })
  await shrinkViewport(page, 700)
  await page.getByRole('button', { name: 'Fechar comentários', exact: true }).click()
  await page.locator('.community-post').first().getByRole('button', { name: 'Mais opções', exact: true }).click()
  await page.locator('.community-post').first().getByRole('button', { name: 'Denunciar', exact: true }).click()
  await capture(page, 'community-report-320', page.locator('.community-report-dialog'), { fullPage: false })
  await shrinkViewport(page, 420); await capture(page, 'community-report-keyboard-320', page.locator('.community-report-dialog'), { fullPage: false }); await shrinkViewport(page, 700)
  await page.getByRole('button', { name: 'Fechar denúncia', exact: true }).click()
  await page.locator('.community-file-input').setInputFiles({ name: 'fixture.webp', mimeType: 'image/webp', buffer: photo })
  await capture(page, 'community-crop-320', page.locator('.community-crop-viewport'), { fullPage: false })
  const cropConfirmation = page.getByRole('button', { name: 'OK', exact: true })
  expect(await cropConfirmation.evaluate(button => {
    const box = button.getBoundingClientRect(), front = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
    return button === front || button.contains(front)
  }), 'Bottom navigation must not cover the crop confirmation').toBe(true)
  await page.getByRole('button', { name: 'OK', exact: true }).click()
  await capture(page, 'community-composer-320', page.locator('#community-caption'), { fullPage: false })
  await shrinkViewport(page, 420); await page.locator('#community-caption').scrollIntoViewIfNeeded()
  await expect(page.locator('#community-caption')).toBeInViewport(); await capture(page, 'community-composer-keyboard-320', page.locator('#community-caption'), { fullPage: false }); await shrinkViewport(page, 700)
  await page.getByRole('button', { name: 'Fechar postagem', exact: true }).click()
  await page.locator('.community-topbar').getByRole('button', { name: 'Mais opções', exact: true }).click()
  await page.getByRole('dialog', { name: 'Mais opções', exact: true }).getByRole('button', { name: 'Notificações', exact: true }).click()
  await capture(page, 'community-notifications-320', page.locator('.community-notification-sheet'), { fullPage: false })
})

test('community crop remains clear after closing a report and comment options stay usable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await setup(page)
  await page.goto('/#/community')
  await page.getByRole('button', { name: 'Abrir comentários', exact: true }).first().click()
  await page.getByRole('button', { name: 'Opções do comentário', exact: true }).first().click()
  const menu = page.locator('.community-comment-menu-actions')
  await expect(menu.getByRole('button', { name: 'Denunciar', exact: true })).toBeVisible()
  await capture(page, 'community-comment-menu-320', menu, { fullPage: false })
  await page.getByRole('button', { name: 'Opções do comentário', exact: true }).first().click()
  await page.getByRole('button', { name: 'Fechar comentários', exact: true }).click()
  await expect(page.locator('.community-overlay')).toHaveCount(0)
  await page.locator('.community-post').first().getByRole('button', { name: 'Mais opções', exact: true }).click()
  await page.locator('.community-post').first().getByRole('button', { name: 'Denunciar', exact: true }).click()
  await page.getByRole('button', { name: 'Fechar denúncia', exact: true }).click()
  await page.locator('.community-file-input').setInputFiles({ name: 'fixture.webp', mimeType: 'image/webp', buffer: photo })
  await expect(page.locator('.community-crop-viewport')).toBeVisible()
  await expect(page.locator('#tabbar')).toBeHidden()
  await expect(page.locator('.community-overlay')).toHaveCount(1)
  await capture(page, 'community-crop-settled-320', page.locator('.community-crop-viewport'), { fullPage: false })
  await page.getByRole('button', { name: 'Formato vertical', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Formato vertical', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Mover foto para baixo', exact: true }).click()
  await page.getByRole('button', { name: 'OK', exact: true }).click()
  await capture(page, 'community-crop-confirmed-320', page.locator('#community-caption'), { fullPage: false })
  await page.getByRole('button', { name: 'Fechar postagem', exact: true }).click()
  await expect(page.locator('.community-overlay')).toHaveCount(0)
  await expect(page.locator('#tabbar')).toBeVisible()
})

test('public landing and auth modes fit narrow forms and preserve real submit states', async ({ page }) => {
  await seed(page, { guest: false, entered: false }); await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/auth/v1/signup*', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ user: { id: USER, email: 'mobile@example.invalid', identities: [] }, session: null }) }))
  await page.route('**/auth/v1/recover*', route => route.fulfill({ contentType: 'application/json', body: '{}' }))
  await page.goto('/'); await expect(page.locator('.landing-actions .btn.primary')).toHaveCSS('color', 'rgb(0, 0, 0)'); await capture(page, 'landing-390', page.locator('.landing-hero-copy > h1'))
  await page.locator('.landing-nav-cta').click(); await page.setViewportSize({ width: 320, height: 700 })
  await capture(page, 'auth-signin-320', page.locator('.auth-form'))
  await expect(page.locator('.auth-submit .btn.primary')).toHaveCSS('color', 'rgb(0, 0, 0)')
  await page.locator('.auth-form .link').last().click(); await capture(page, 'auth-signup-320', page.locator('.auth-consent'))
  await page.locator('input[autocomplete="name"]').fill('Pessoa Teste'); await page.locator('input[type="email"]').fill('mobile@example.invalid')
  await page.locator('input[autocomplete="new-password"]').nth(0).fill('SenhaForte123!'); await page.locator('input[autocomplete="new-password"]').nth(1).fill('SenhaForte123!')
  await page.locator('.auth-consent input').check(); await page.locator('.auth-submit button').click()
  await capture(page, 'auth-confirmation-320', page.locator('[data-resend-confirmation]'))
  await page.locator('.auth-form .link').last().click(); await page.locator('.auth-form .link').first().click()
  await capture(page, 'auth-recovery-320', page.locator('input[type="email"]'))
})

test('student onboarding preserves 44px weekday choices on a local scroll track', async ({ page }) => {
  const state = stateFixture(); state.onboardingDone = false
  state.onboardingDraft = { version: 1, kind: 'training', owner: 'anonymous', step: 2, values: { name: 'Pessoa Teste', intention: 'self', avatarId: 'avatar-27', birthDate: '1995-01-01', sex: 'male', height: '1,75', startWeight: '75', targetWeight: '', goal: 'build_muscle', experience: 'intermediate', preferredWorkoutMinutes: 60, unit: 'kg', planMode: 'weekly' }, days: [1, 3, 5] }
  await seed(page, { state }); await page.goto('/#/onboarding'); await capture(page, 'onboarding-student-390', page.locator('.training-days'))
  await page.setViewportSize({ width: 320, height: 700 }); await capture(page, 'onboarding-days-320', page.locator('.training-days'))
  expect(await page.locator('.training-days button').evaluateAll(nodes => nodes.every(node => node.getBoundingClientRect().width >= 44))).toBe(true)
})

test('professional onboarding has mobile specialty controls and grouped fields', async ({ page }) => {
  const state = stateFixture(); state.onboardingDone = false
  state.onboardingDraft = { version: 1, kind: 'professional', owner: `account:${USER}`, step: 0, values: { professionalName: 'Profissional Teste', bio: 'Treinamento individual com foco em progressão.', specialties: ['strength'], stateUf: '', cityName: '' } }
  await seed(page, { professional: true, state, rpc: { professional_profiles: null } }); await page.goto('/#/onboarding')
  await capture(page, 'onboarding-professional-390', page.locator('.professional-onboarding-chip').first())
  await page.setViewportSize({ width: 320, height: 700 }); await capture(page, 'onboarding-professional-320', page.locator('.professional-onboarding-chip').first())
  expect(await page.locator('.professional-onboarding-chip').evaluateAll(nodes => nodes.every(node => node.getBoundingClientRect().height >= 44))).toBe(true)
})

test('password reset and account association expose their actual owned-session forms', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 }); await setup(page); await page.goto('/#/account')
  await expect(page.locator('.more-account-card')).toBeVisible()
  await page.evaluate(async () => {
    // eslint-disable-next-line import/no-unresolved -- Vite browser module
    const { openAuthSheet } = await import('/src/components/AuthSheet.jsx')
    openAuthSheet('reset_password')
  })
  await capture(page, 'auth-reset-password-320', page.locator('input[autocomplete="new-password"]').first(), { fullPage: false })
  await page.locator('input[autocomplete="new-password"]').nth(0).fill('SenhaNovaForte123!'); await page.locator('input[autocomplete="new-password"]').nth(1).fill('SenhaNovaForte123!')
  await page.locator('.auth-submit button').click(); await capture(page, 'auth-reset-success-320', page.getByRole('heading', { name: 'Senha atualizada', exact: true }), { fullPage: false })
  await page.getByRole('button', { name: 'Continuar no FPP', exact: true }).click()
  await page.evaluate(async () => {
    // eslint-disable-next-line import/no-unresolved -- Vite browser module
    const { openAccountAssociation } = await import('/src/components/AccountAssociationSheet.jsx')
    openAccountAssociation({ conflict: true, onChoice: () => true })
  })
  await capture(page, 'account-association-320', page.getByRole('heading', { name: 'Escolha qual cópia manter', exact: true }), { fullPage: false })
  await expect(page.locator('.sheet .lrow')).toHaveCount(3)
})

test('account restoration error preserves its retry screen', async ({ page }) => {
  const state = stateFixture(); state.onboardingDone = false
  await seed(page, { authenticated: true, state, rpc: { account_preferences: { __error: { status: 503, body: { message: 'Fixture preferences unavailable' } } } } })
  await page.addInitScript(user => { localStorage.removeItem(`fpp_account_cache_v1:${user}`); localStorage.removeItem(`fpp_account_sync_v1:${user}`) }, USER)
  await page.route('**/rest/v1/account_snapshots?*', route => route.fulfill({ contentType: 'application/json', body: 'null' }))
  await page.goto('/#/account')
  await capture(page, 'account-restore-error-390', page.locator('.account-restore'))
  await page.locator('.account-restore').getByRole('button', { name: 'Tentar novamente', exact: true }).click()
  await expect(page.locator('.account-restore')).toBeVisible()
})

test('auth entry and recovery confirmation complete the modal coverage', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await seed(page, { guest: false, entered: false })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/auth/v1/recover*', route => route.fulfill({ contentType: 'application/json', body: '{}' }))
  await page.goto('/')
  await expect(page.locator('.landing-nav-cta')).toBeVisible()
  await page.evaluate(async () => {
    // eslint-disable-next-line import/no-unresolved -- Vite browser module
    const { openAuthSheet } = await import('/src/components/AuthSheet.jsx')
    openAuthSheet('entry')
  })
  await capture(page, 'auth-entry-320', page.locator('.auth-entry'), { fullPage: false })
  await page.locator('.auth-entry').getByRole('button', { name: 'Entrar', exact: true }).click()
  await page.locator('.auth-form .link').first().click()
  await page.locator('input[type="email"]').fill('mobile@example.invalid')
  await page.locator('.auth-submit button').click()
  await capture(page, 'auth-recovery-sent-320', page.getByRole('heading', { name: 'Confira seu email', exact: true }), { fullPage: false })
  const manifestPath = path.join(output, 'coverage-manifest.json')
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : { source: 'Synthetic browser audit', auth_completion: null }
  manifest.auth_completion = { states: ['entry', 'recovery_sent'], captures: ['auth-entry-320.png', 'auth-recovery-sent-320.png'], fixture_only: true, errors: pageErrors.get(page) }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
})
