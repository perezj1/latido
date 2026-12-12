import assert from 'node:assert/strict'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { chromium, expect } from '@playwright/test'

const baseUrl = process.env.LATIDO_TEST_URL || 'http://127.0.0.1:8080'
const browser = await chromium.launch({ headless:true })
const output = await mkdtemp(path.join(tmpdir(), 'latido-navidad-'))
try {
  for (const [name, viewport] of [['desktop',{ width:1440, height:1000 }], ['tablet',{ width:820, height:1000 }], ['mobile',{ width:390, height:844 }], ['small-mobile',{ width:320, height:740 }]]) {
    const context = await browser.newContext({ viewport, reducedMotion:'reduce' })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    // Keep tests independent of the live backend. Navidad must work without it.
    await context.route(/https:\/\/.*supabase\.(co|in)\//, route => route.abort())
    await page.goto(`${baseUrl}/navidad`)
    await expect(page.getByRole('heading', { level:1 })).toContainText('nadie solo.')
    await page.getByRole('button', { name:'Solo necesarias', exact:true }).click()
    await expect(page.locator('#sel option')).toHaveCount(27)
    await expect(page.locator('.christmas-canton, #chips, .list-head')).toHaveCount(0)
    await expect(page.locator('.btn svg, .hero-actions .link svg')).toHaveCount(0)
    await expect(page.locator('.hero-note')).toContainText('Gratis y sin registro.')
    await expect(page.locator('.hero-note')).not.toContainText('registro en Latido')
    await expect(page.locator('#map .xmas-map-region')).toHaveCount(26)
    assert.equal(await page.locator('#map').evaluate(el => getComputedStyle(el).pointerEvents), 'none')
    assert.ok(!page.url().includes('/auth'))
    assert.equal(await page.locator('a[href*="chat.whatsapp.com"]').count(), 0)
    await expect(page.locator('.origin')).toContainText('Gracias a Road to Swiss')
    const collaborate = page.getByRole('link', { name:'Quiero colaborar', exact:true })
    const mail = new URL(await collaborate.getAttribute('href'))
    assert.equal(mail.protocol, 'mailto:')
    assert.equal(mail.pathname, 'info@latido.ch')
    assert.equal(mail.searchParams.get('subject'), 'Navidad · Quiero colaborar')
    assert.match(mail.searchParams.get('body'), /Cantón y localidad:/)
    await expect(page.locator('.opts li')).toHaveCount(3)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path:`${output}/${name}.png`, fullPage:true })

    const search = page.getByRole('searchbox', { name:'Buscar cantón o ciudad' })
    await search.fill('Lausana')
    assert.equal(await search.evaluate(el => getComputedStyle(el).outlineStyle), 'none')
    assert.ok((await search.evaluate(el => getComputedStyle(el.closest('.field')).boxShadow)).includes('214, 177, 105'))
    await expect(page.locator('#sel option')).toHaveCount(2)
    await page.getByLabel('Elige tu cantón', { exact:true }).selectOption('VD')
    await expect(page.getByRole('heading', { name:'Estas fiestas en Vaud' })).toBeVisible()
    await expect(page.getByRole('button', { name:'Grupo en preparación', exact:true })).toBeDisabled()
    await expect(page.locator('#map .is-selected')).toHaveAttribute('data-code', 'VD')
    await expect(page.locator('#map .is-muted')).toHaveCount(25)
    await page.locator('#map .xmas-map-region[data-code="ZH"]').dispatchEvent('click')
    await expect(page.locator('#sel')).toHaveValue('VD')
    assert.equal(new URL(page.url()).searchParams.get('canton'), 'VD')
    await search.fill('ciudad que no existe')
    await expect(page.getByText('No encontramos ese cantón o ciudad.')).toBeVisible()
    await page.getByRole('button', { name:'Limpiar búsqueda' }).click()
    await expect(page.locator('#sel option')).toHaveCount(27)
    await page.getByLabel('Elige tu cantón', { exact:true }).selectOption('ZH')
    await expect(page.getByRole('heading', { name:'Estas fiestas en Zúrich' })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name:'Estas fiestas en Zúrich' })).toBeVisible()
    await page.getByText('¿Necesito registrarme?', { exact:true }).click()
    await expect(page.getByText(/No necesitas registrarte,/)).toBeVisible()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true)

    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', { configurable:true, value:undefined })
      Object.defineProperty(navigator, 'clipboard', { configurable:true, value:{ writeText:async text => { window.__sharedUrl = text } } })
    })
    await page.getByRole('button', { name:'Compartir esta iniciativa' }).click()
    await expect(page.getByText('Enlace copiado. Compártelo con quien pueda necesitarlo.')).toBeVisible()
    assert.equal(await page.evaluate(() => window.__sharedUrl), `${baseUrl}/navidad`)
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable:true, value:{ writeText:async () => { throw new Error('blocked') } } })
    })
    await page.getByRole('button', { name:'Compartir esta iniciativa' }).click()
    await expect(page.getByRole('textbox', { name:'Enlace para compartir' })).toHaveValue(`${baseUrl}/navidad`)

    await page.goto(`${baseUrl}/navidad/?canton=GE`)
    await expect(page.getByRole('heading', { name:'Estas fiestas en Ginebra' })).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://latido.ch/navidad')
    assert.deepEqual(errors, [])
    await context.close()
    console.log(`${name}: acceso público, búsqueda, selección, recarga, FAQ y compartir correctos.`)
  }

  // Exercise the configured-link branch without adding a fake invite to the project.
  const context = await browser.newContext()
  await context.addInitScript(() => localStorage.setItem('latido_cookie_consent', JSON.stringify({ policyVersion:'2026-08-08', expiresAt:'2099-01-01T00:00:00.000Z', categories:{ necessary:true, analytics:false, externalMedia:false } })))
  const page = await context.newPage()
  await page.goto(`${baseUrl}/navidad?canton=ZH`)
  await page.evaluate(async () => {
    const { CHRISTMAS_WHATSAPP_LINKS } = await import('/src/lib/navidad.js')
    CHRISTMAS_WHATSAPP_LINKS.ZH = 'https://chat.whatsapp.com/TestInvite1234567890'
  })
  await page.getByLabel('Elige tu cantón', { exact:true }).selectOption('GE')
  await page.getByLabel('Elige tu cantón', { exact:true }).selectOption('ZH')
  const invite = page.getByRole('link', { name:/Entrar en WhatsApp/ })
  await expect(invite).toHaveAttribute('href', 'https://chat.whatsapp.com/TestInvite1234567890')
  await expect(invite).toHaveAttribute('target', '_blank')
  await expect(invite).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(invite.locator('svg')).toHaveCount(0)
  await expect(page.getByText('Grupo disponible', { exact:true }).first()).toBeVisible()
  await page.screenshot({ path:`${output}/grupo-activo.png`, fullPage:true })
  await page.getByRole('button', { name:'Configurar cookies' }).click()
  await expect(page.getByRole('button', { name:'Guardar selección' })).toBeVisible()
  await page.getByRole('button', { name:'Guardar selección' }).click()

  await context.addInitScript(() => localStorage.setItem('sb-navidad-test-auth-token', JSON.stringify({
    expires_at:4102444800,
    user:{ id:'00000000-0000-0000-0000-000000000001', app_metadata:{ provider:'google' }, user_metadata:{ latido_onboarding_completed:false } },
  })))
  const visited = []
  page.on('framenavigated', frame => { if (frame === page.mainFrame()) visited.push(frame.url()) })
  await page.reload()
  await expect(page.getByRole('heading', { level:1 })).toContainText('nadie solo.')
  assert.ok(visited.every(url => !url.includes('/auth')), 'Los perfiles incompletos también acceden directamente')
  await context.close()
  console.log('Grupo activo: invitación y estado comprobados sin abrir WhatsApp.')
  console.log(`Capturas: ${output}`)
} finally {
  await browser.close()
}
