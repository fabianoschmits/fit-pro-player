import { test, expect } from '@playwright/test'
import { seed, stateFixture } from './fixtures.test.js'

async function load(page, { theme = 'dark', width = 390 } = {}) {
  await page.setViewportSize({ width, height: 844 })
  const state = stateFixture(); state.theme = theme
  await seed(page, { authenticated: true, state })
  await page.goto('/#/home', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.dial-toggle')).toBeVisible()
}


// Nome cabe inteiro dentro da área do item, sem sair da tela.
async function expectLabelFits(page, key, viewportWidth) {
  const item = page.locator(`[data-dial-key="${key}"]`)
  await expect(item).toHaveClass(/is-highlight/)
  const label = item.locator('.dial-item-label')
  await expect(label).toBeVisible()
  const fit = await label.evaluate(el => ({
    scrollWidth: el.scrollWidth, clientWidth: el.clientWidth,
    scrollHeight: el.scrollHeight, clientHeight: el.clientHeight,
  }))
  expect(fit.scrollWidth).toBeLessThanOrEqual(fit.clientWidth + 1)
  expect(fit.scrollHeight).toBeLessThanOrEqual(fit.clientHeight + 1)
  const box = await item.boundingBox()
  expect(box.x).toBeGreaterThanOrEqual(-1)
  expect(box.x + box.width).toBeLessThanOrEqual(viewportWidth + 1)
}

// Todos os nomes visíveis cabem na área do item e não se sobrepõem.
async function expectAllLabelsFit(page) {
  const labels = page.locator('.dial-item-label')
  const count = await labels.count()
  const boxes = []
  for (let i = 0; i < count; i++) {
    const label = labels.nth(i)
    await expect(label).toBeVisible()
    const fit = await label.evaluate(el => ({ sw: el.scrollWidth, cw: el.clientWidth }))
    expect(fit.sw).toBeLessThanOrEqual(fit.cw + 1)
    boxes.push(await label.boundingBox())
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j]
      const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
      const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
      expect(overlapX <= 1 || overlapY <= 1, `nomes ${i} e ${j} sobrepostos`).toBe(true)
    }
  }
}

test('botão dinâmico FPP abre semicírculo para cima com menus e submenus', async ({ page }, info) => {
  await load(page)
  await expect(page.locator('.dial-toggle img.dial-toggle-logo')).toHaveAttribute('src', '/fpp-wordmark.svg')
  // Fechado é só o logo FPP flutuando: sem card/pílula ao redor.
  const toggleStyle = await page.locator('.dial-toggle').evaluate(el => {
    const cs = getComputedStyle(el)
    return { bg: cs.backgroundColor, border: cs.borderTopWidth, shadow: cs.boxShadow }
  })
  expect(toggleStyle).toEqual({ bg: 'rgba(0, 0, 0, 0)', border: '0px', shadow: 'none' })
  await expect(page.locator('.corner-nav-main')).toBeHidden()
  await page.screenshot({ path: info.outputPath('dial-fechado-dark.png') })

  await page.locator('.dial-toggle').click()
  await expect(page.locator('.dial-wrap')).toHaveClass(/is-open/)
  for (const key of ['home', 'plan', 'start', 'progress', 'community', 'account', 'more']) {
    await expect(page.locator(`[data-dial-key="${key}"]`)).toBeVisible()
  }
  // Ícones com nome embaixo, flutuando: sem card/setor atrás, sem círculo.
  await expect(page.locator('.dial-item.is-highlight')).toHaveCount(0)
  await expect(page.locator('.dial-arc')).toHaveCount(0)
  await expect(page.locator('[data-dial-key="plan"] .dial-item-label')).toBeVisible()
  await expect(page.locator('[data-dial-key="community"] .dial-item-label')).toHaveText('Comunidade')
  const itemStyle = await page.locator('[data-dial-key="plan"]').evaluate(el => {
    const cs = getComputedStyle(el)
    const icon = getComputedStyle(el.querySelector('.dial-item-icon'))
    const label = getComputedStyle(el.querySelector('.dial-item-label'))
    return {
      bg: cs.backgroundColor, border: cs.borderTopWidth, shadow: cs.boxShadow,
      iconRadius: icon.borderRadius, iconBg: icon.backgroundColor,
      iconFilter: icon.filter, labelShadow: label.textShadow,
    }
  })
  expect(itemStyle.bg).toBe('rgba(0, 0, 0, 0)')
  expect(itemStyle.border).toBe('0px')
  expect(itemStyle.shadow).toBe('none')
  expect(itemStyle.iconRadius).toBe('0px')
  expect(itemStyle.iconBg).toBe('rgba(0, 0, 0, 0)')
  expect(itemStyle.iconFilter).not.toBe('none')
  expect(itemStyle.labelShadow).not.toBe('none')
  await expectAllLabelsFit(page)
  await page.screenshot({ path: info.outputPath('dial-aberto-dark.png') })

  // Passar sobre a opção amplia (salto), nome continua dentro da área do item.
  const progressBox = await page.locator('[data-dial-key="progress"]').boundingBox()
  await page.mouse.move(progressBox.x + progressBox.width / 2, progressBox.y + progressBox.height / 2)
  await expectLabelFits(page, 'progress', 390)
  await page.screenshot({ path: info.outputPath('dial-destaque-dark.png') })

  // Submenu da Evolução no próprio arco, centro com área e Voltar.
  await page.locator('[data-dial-key="progress"]').click()
  await expect(page.locator('.dial-center--back')).toContainText('Evolução')
  await expect(page.locator('[data-dial-key="progress-history"]')).toBeVisible()
  await expect(page.locator('[data-dial-key="progress-photos"]')).toBeVisible()
  await expectAllLabelsFit(page)
  await page.screenshot({ path: info.outputPath('dial-evolucao-dark.png') })
  await page.locator('.dial-center--back').click()
  await expect(page.locator('[data-dial-key="plan"]')).toBeVisible()

  // Nome longo do submenu cabe na área do item, sem overflow.
  await page.locator('[data-dial-key="plan"]').click()
  const profBox = await page.locator('[data-dial-key="plan-professionals"]').boundingBox()
  await page.mouse.move(profBox.x + profBox.width / 2, profBox.y + profBox.height / 2)
  await expectLabelFits(page, 'plan-professionals', 390)
  await page.locator('.dial-center--back').click()

  // Mais fecha o dial e abre a lateral existente.
  await page.locator('[data-dial-key="more"]').click()
  await expect(page.locator('.dial-wrap')).not.toHaveClass(/is-open/)
  await expect(page.locator('.corner-nav-more')).toHaveClass(/is-visible/)
  await page.screenshot({ path: info.outputPath('dial-mais-dark.png') })
  await page.keyboard.press('Escape')
  await expect(page.locator('.corner-nav-more')).not.toHaveClass(/is-visible/)
  await expect(page.locator('.dial-wrap')).not.toHaveClass(/is-open/)

  // Arrastar sobre o arco destaca e soltar navega.
  await page.locator('.dial-toggle').click()
  await page.waitForTimeout(500) // fim da animação de abertura, coordenadas estáveis
  const plan = await page.locator('[data-dial-key="plan"]').boundingBox()
  await page.mouse.move(195, 700)
  await page.mouse.down()
  await page.mouse.move(plan.x + plan.width / 2, plan.y + plan.height / 2, { steps: 10 })
  await expect(page.locator('[data-dial-key="plan"]')).toHaveClass(/is-highlight/)
  await page.mouse.up()
  await expect(page.locator('[data-dial-key="plan-library"]')).toBeVisible()
  await page.locator('[data-dial-key="plan-library"]').click()
  await expect(page).toHaveURL(/#\/library$/)
  // Fora da página inicial, menu atual.
  await expect(page.locator('.dial-toggle')).toHaveCount(0)
  await expect(page.locator('.corner-nav-main')).toBeVisible()
})

test('visitante de teste entra sem conta e vê o FPP na home', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const state = stateFixture(); state.onboardingDone = false; state.profile = { name: '' }
  await seed(page, { authenticated: false, guest: false, entered: false, state })
  await page.goto('/#/', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Entrar como visitante (teste)' }).click()
  await expect(page).toHaveURL(/#\/home$/)
  await expect(page.locator('.dial-toggle')).toBeVisible()
  await expect(page.locator('.dial-toggle img.dial-toggle-logo')).toHaveAttribute('src', '/fpp-wordmark.svg')
  await expect(page.locator('.corner-nav-main')).toBeHidden()
  await page.screenshot({ path: info.outputPath('dial-visitante-home.png') })

  await page.locator('.dial-toggle').click()
  await page.locator('[data-dial-key="progress"]').click()
  await expect(page.locator('[data-dial-key="progress-history"]')).toBeVisible()
  await page.locator('.dial-center--back').click()
  await page.locator('[data-dial-key="more"]').click()
  await expect(page.locator('.corner-nav-more')).toHaveClass(/is-visible/)
  await page.keyboard.press('Escape')

  await page.locator('.dial-toggle').click()
  await page.locator('[data-dial-key="plan"]').click()
  await page.locator('[data-dial-key="plan-library"]').click()
  await expect(page).toHaveURL(/#\/library$/)
  await expect(page.locator('.corner-nav-main')).toBeVisible()
  await page.locator('.corner-nav-tab').first().click()
  await expect(page).toHaveURL(/#\/home$/)
  await expect(page.locator('.dial-toggle')).toBeVisible()
  await expect(page.locator('.corner-nav-main')).toBeHidden()
})

test('cliente convidado/local também vê o FPP na home', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await seed(page, { authenticated: false, guest: true, entered: true })
  await page.goto('/#/home', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.dial-toggle')).toBeVisible()
  await expect(page.locator('.corner-nav-main')).toBeHidden()
})

test('botão dinâmico no tema claro e largura estreita', async ({ page }, info) => {
  await load(page, { theme: 'light', width: 320 })
  await page.locator('.dial-toggle').click()
  await expect(page.locator('.dial-wrap')).toHaveClass(/is-open/)
  const box = await page.locator('.dial-wrap').boundingBox()
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(320)
  await expectAllLabelsFit(page)
  await page.screenshot({ path: info.outputPath('dial-aberto-light-320.png') })
  await page.locator('[data-dial-key="account"]').click()
  await expect(page.locator('[data-dial-key="account-settings"]')).toBeVisible()
  const settingsBox = await page.locator('[data-dial-key="account-settings"]').boundingBox()
  await page.mouse.move(settingsBox.x + settingsBox.width / 2, settingsBox.y + settingsBox.height / 2)
  await expectLabelFits(page, 'account-settings', 320)
  await page.screenshot({ path: info.outputPath('dial-conta-light-320.png') })
})
