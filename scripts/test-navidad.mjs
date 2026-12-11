import assert from 'node:assert/strict'
import { CHRISTMAS_CANTONS, CHRISTMAS_WHATSAPP_LINKS, getChristmasWhatsappUrl, searchChristmasCantons } from '../src/lib/navidad.js'
import { getLlmsText, getPublicSeoPages, getSeoForLocation, getSeoSnapshot, SEARCHABLE_SITE_PAGES } from '../src/lib/seo.js'

assert.equal(CHRISTMAS_CANTONS.length, 26)
assert.equal(new Set(CHRISTMAS_CANTONS.map(canton => canton.code)).size, 26)
assert.deepEqual(Object.keys(CHRISTMAS_WHATSAPP_LINKS).sort(), CHRISTMAS_CANTONS.map(canton => canton.code).sort())
for (const [query, code] of [['zurich','ZH'],['ZÚRICH','ZH'],['Winterthur','ZH'],['Lausana','VD'],['LAUSANNE','VD'],['GE','GE'],['Genève','GE'],['Bâle','BS'],['Tesino','TI'],['Luzern','LU'],['Appenzell interiores','AI']]) {
  assert.ok(searchChristmasCantons(query).some(canton => canton.code === code), `${query} debe encontrar ${code}`)
}
assert.equal(searchChristmasCantons('   ').length, 26)
assert.equal(searchChristmasCantons('Atlantis').length, 0)
assert.equal(getChristmasWhatsappUrl('XX'), null)

const original = CHRISTMAS_WHATSAPP_LINKS.ZH
try {
  for (const invalid of ['', 'javascript:alert(1)', 'https://evil.test/invite12345678', 'https://chat.whatsapp.com.evil.test/invite12345678', 'http://chat.whatsapp.com/invite12345678', 'https://user:pass@chat.whatsapp.com/invite12345678', 'https://chat.whatsapp.com:444/invite12345678', 'https://chat.whatsapp.com/']) {
    CHRISTMAS_WHATSAPP_LINKS.ZH = invalid
    assert.equal(getChristmasWhatsappUrl('ZH'), null, invalid)
  }
  CHRISTMAS_WHATSAPP_LINKS.ZH = 'https://chat.whatsapp.com/ExampleInvite1234567890?mode=gi_t'
  assert.equal(getChristmasWhatsappUrl('ZH'), CHRISTMAS_WHATSAPP_LINKS.ZH)
} finally {
  CHRISTMAS_WHATSAPP_LINKS.ZH = original
}

const seo = getSeoForLocation({ pathname:'/navidad/', search:'?canton=ZH' })
assert.equal(seo.canonical, 'https://latido.ch/navidad')
assert.match(seo.title, /Road to Swiss/)
assert.ok(getPublicSeoPages().some(page => page.path === '/navidad'))
assert.equal(seo.robots, 'noindex, nofollow')
assert.ok(!SEARCHABLE_SITE_PAGES.some(page => page.href.includes('/navidad')))
assert.ok(!getLlmsText().includes('/navidad'))
assert.match(getSeoSnapshot(seo).body, /Gracias a Road to Swiss/)
console.log('Navidad: 26 cantones, búsquedas, enlaces de WhatsApp y SEO correctos.')
