import assert from 'node:assert/strict'
import { CHRISTMAS_CANTONS, CHRISTMAS_GROUPS, CHRISTMAS_WHATSAPP_LINKS, getChristmasGroup, getChristmasWhatsappUrl, searchChristmasCantons, searchChristmasGroups } from '../src/lib/navidad.js'
import { getLlmsText, getPublicSeoPages, getSeoForLocation, getSeoSnapshot, SEARCHABLE_SITE_PAGES } from '../src/lib/seo.js'

assert.equal(CHRISTMAS_CANTONS.length, 26)
assert.equal(new Set(CHRISTMAS_CANTONS.map(canton => canton.code)).size, 26)
assert.equal(CHRISTMAS_GROUPS.length, 6)
assert.deepEqual(Object.keys(CHRISTMAS_WHATSAPP_LINKS).sort(), CHRISTMAS_GROUPS.map(group => group.id).sort())
const covered = CHRISTMAS_GROUPS.flatMap(group => group.cantons)
assert.equal(covered.length, 26, 'Cada cantón tiene exactamente un grupo')
assert.deepEqual([...covered].sort(), CHRISTMAS_CANTONS.map(c => c.code).sort())
for (const [id, codes, invite] of [
  ['zurich-este', 'ZH AG AI AR GL GR SG SH TG', 'JB6Yn6HoloG0lE5xBFTECW'],
  ['tesino', 'TI', 'JvnYw6JJQYgJNKuBuB7Qwh'],
  ['ginebra', 'GE', 'I2Vdv3hbXG1Dx3nlzM6ezv'],
  ['vaud-valais', 'VD VS FR NE', 'KuNKev4jZcaIW8hHseabp1'],
  ['berna-basilea', 'BE BL BS JU SO', 'Di2H2uYYKku2MnGgPTJbl4'],
  ['lucerna-centro', 'LU NW OW SZ UR ZG', 'CmE8Drx4iMKEufOy7TrGjm'],
]) {
  const expected = `https://chat.whatsapp.com/${invite}?s=cl&p=i&iam=2`
  assert.equal(getChristmasWhatsappUrl(id), expected)
  for (const code of codes.split(' ')) {
    assert.equal(getChristmasGroup(code.toLowerCase())?.id, id)
    assert.equal(getChristmasWhatsappUrl(code), expected)
    assert.ok(searchChristmasGroups(code).some(group => group.id === id))
  }
}
assert.deepEqual(searchChristmasGroups('Lausana').map(g => g.id), ['vaud-valais'])
assert.deepEqual(searchChristmasGroups('Zug').map(g => g.id), ['lucerna-centro'])
assert.deepEqual(searchChristmasGroups('Bâle').map(g => g.id), ['berna-basilea'])
assert.equal(searchChristmasGroups('').length, 6)
assert.equal(searchChristmasGroups('Atlantis').length, 0)
for (const [query, code] of [['zurich','ZH'],['ZÚRICH','ZH'],['Winterthur','ZH'],['Lausana','VD'],['LAUSANNE','VD'],['GE','GE'],['Genève','GE'],['Bâle','BS'],['Tesino','TI'],['Luzern','LU'],['Appenzell interiores','AI']]) {
  assert.ok(searchChristmasCantons(query).some(canton => canton.code === code), `${query} debe encontrar ${code}`)
}
assert.equal(searchChristmasCantons('   ').length, 26)
assert.equal(searchChristmasCantons('Atlantis').length, 0)
assert.equal(getChristmasWhatsappUrl('XX'), null)

const original = CHRISTMAS_WHATSAPP_LINKS['zurich-este']
try {
  for (const invalid of ['', 'javascript:alert(1)', 'https://evil.test/invite12345678', 'https://chat.whatsapp.com.evil.test/invite12345678', 'http://chat.whatsapp.com/invite12345678', 'https://user:pass@chat.whatsapp.com/invite12345678', 'https://chat.whatsapp.com:444/invite12345678', 'https://chat.whatsapp.com/']) {
    CHRISTMAS_WHATSAPP_LINKS['zurich-este'] = invalid
    assert.equal(getChristmasWhatsappUrl('ZH'), null, invalid)
  }
  CHRISTMAS_WHATSAPP_LINKS['zurich-este'] = 'https://chat.whatsapp.com/ExampleInvite1234567890?mode=gi_t'
  assert.equal(getChristmasWhatsappUrl('ZH'), CHRISTMAS_WHATSAPP_LINKS['zurich-este'])
} finally {
  CHRISTMAS_WHATSAPP_LINKS['zurich-este'] = original
}

const seo = getSeoForLocation({ pathname:'/navidad/', search:'?canton=ZH' })
assert.equal(seo.canonical, 'https://latido.ch/navidad')
assert.match(seo.title, /Road to Swiss/)
assert.ok(getPublicSeoPages().some(page => page.path === '/navidad'))
assert.equal(seo.robots, 'noindex, nofollow')
assert.ok(!SEARCHABLE_SITE_PAGES.some(page => page.href.includes('/navidad')))
assert.ok(!getLlmsText().includes('/navidad'))
assert.match(getSeoSnapshot(seo).body, /Una propuesta de aridondetoque \(Road to Swiss\), creada por Latido.ch/)
assert.match(seo.description, /toda la comunidad hispanohablante en Suiza/)
console.log('Navidad: seis grupos, cobertura de los 26 cantones, búsquedas, invitaciones seguras y SEO correctos.')
