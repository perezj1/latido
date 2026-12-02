import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { loadEnv } from 'vite'
import { createClient } from '@supabase/supabase-js'
import { SOCARRAT_BUSINESS, SOCARRAT_OFFERS, SOCARRAT_PROVIDER_ID, SOCARRAT_GALLERY } from '../src/lib/socarrat.js'
import { calculateBusinessVerification } from '../src/lib/businessVerification.js'

const publish = process.argv.includes('--publish')
const env = loadEnv('development', process.cwd(), '')
assert.ok(env.SUPABASE_SERVICE_ROLE_KEY, 'A server-side Supabase connection is required')
const db = createClient(env.SUPABASE_URL || env.VITE_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const checked = ({ data, error }) => { if (error) throw error; return data }
const matches = checked(await db.from('providers').select('id,name,city,canton,phone,whatsapp,email,website,active,deleted_at')
  .or('name.ilike.%socarrat%,website.ilike.%socarratgeneve%,email.eq.socarratgastronomic@gmail.com,phone.ilike.%513%49%83%,whatsapp.ilike.%513%49%83%'))
assert.ok(!matches.some(item => item.id !== SOCARRAT_PROVIDER_ID), 'A matching business already exists; review it instead of creating a duplicate')
assert.ok(!matches.some(item => item.deleted_at), 'The matching business is archived')
const existingOffers = checked(await db.from('latido_card_offers').select('*').eq('provider_id', SOCARRAT_PROVIDER_ID))
const participating = checked(await db.from('latido_card_businesses').select('*').eq('provider_id', SOCARRAT_PROVIDER_ID).maybeSingle())
assert.ok(!participating?.suspended, 'The business is suspended')
for (const definition of SOCARRAT_OFFERS) {
  const existing = existingOffers.find(item => item.id === definition.id)
  if (existing) {
    for (const key of ['title','description','benefit_type','benefit_value','minimum_spend','usage_period','usage_limit','ends_at'])
      assert.deepEqual(existing[key], definition[key], `Existing offer differs: ${key}`)
    assert.ok(!existing.deleted_at && existing.active, 'Existing offer is archived or paused')
  }
}
console.log(JSON.stringify({ mode: publish ? 'publish' : 'preview', duplicateMatches: matches, name: SOCARRAT_BUSINESS.name,
  category: 'Restaurante (categoría existente: comida, take-away y delivery)',
  offers: SOCARRAT_OFFERS.map(({ id,title,usage_period,ends_at }) => ({ id,title,usage_period,ends_at })),
  physicalAddress: null, minimumSpendCHF: 0, ownerAccount: null }, null, 2))
if (!publish) process.exit(0)

for (const file of ['logo-original.png', ...SOCARRAT_GALLERY.map(photo => photo.file)]) {
  checked(await db.storage.from('publication-images').upload(`businesses/socarrat-geneve/${file}`,
    readFileSync(new URL(`../public/providers/socarrat-geneve/${file}`, import.meta.url)),
    { contentType: 'image/png', upsert: true, cacheControl: '3600' }))
}
const verification = calculateBusinessVerification(SOCARRAT_BUSINESS, { existingBusinesses: matches })
const description = SOCARRAT_BUSINESS.description
if (!matches.length) checked(await db.from('providers').insert({ ...SOCARRAT_BUSINESS, description, active: false,
  verification_status: verification.status, verification_score: verification.score }))
else checked(await db.from('providers').update({ description, photo_url: SOCARRAT_BUSINESS.photo_url,
  partner_logo_url: SOCARRAT_BUSINESS.partner_logo_url }).eq('id', SOCARRAT_PROVIDER_ID))
const gallery = checked(await db.from('provider_photos').select('url').eq('provider_id', SOCARRAT_PROVIDER_ID))
const missingPhotos = SOCARRAT_GALLERY.filter(photo => !gallery.some(existing => existing.url === photo.url))
if (missingPhotos.length) checked(await db.from('provider_photos').insert(missingPhotos.map(photo => ({
  provider_id: SOCARRAT_PROVIDER_ID, url: photo.url, is_main: false, sort_order: photo.sort_order,
}))))
if (!participating) checked(await db.from('latido_card_businesses').insert({ provider_id: SOCARRAT_PROVIDER_ID, active: false }))
const newOffers = SOCARRAT_OFFERS.filter(item => !existingOffers.some(existing => existing.id === item.id))
if (newOffers.length) checked(await db.from('latido_card_offers').insert(newOffers.map(({ presentation,...offer }) => ({
  ...offer, provider_id: SOCARRAT_PROVIDER_ID, active: true,
  original_draft: { type: 'gift', gift: offer.title, legacy_title: offer.title, scope: 'specific',
    detail: presentation.minimumLabel, description: offer.description,
    minimum_spend: '0', requires_claim: false, usage_period: offer.usage_period,
    usage_limit: offer.usage_limit, ends_at: '', presentation },
}))))
// Only replace image metadata; preserve the offer terms and any other draft fields.
for (const offer of existingOffers) {
  const definition = SOCARRAT_OFFERS.find(item => item.id === offer.id)
  if (definition && JSON.stringify(offer.original_draft?.presentation) !== JSON.stringify(definition.presentation)) {
    checked(await db.from('latido_card_offers').update({ original_draft: {
      ...(offer.original_draft || {}), presentation: definition.presentation,
    } }).eq('id', offer.id).eq('provider_id', SOCARRAT_PROVIDER_ID))
  }
}
checked(await db.storage.from('publication-images').remove([
  'businesses/socarrat-geneve/paella.webp',
  'businesses/socarrat-geneve/croquetas.webp',
]))
checked(await db.from('latido_card_businesses').update({ active: true }).eq('provider_id', SOCARRAT_PROVIDER_ID))
checked(await db.from('providers').update({ active: true }).eq('id', SOCARRAT_PROVIDER_ID))
const catalog = checked(await db.rpc('lc_catalog'))
const publicOffers = catalog.filter(item => item.provider_id === SOCARRAT_PROVIDER_ID)
assert.equal(publicOffers.length, 2)
for (const offer of publicOffers) {
  assert.ok(SOCARRAT_OFFERS.some(item => item.id === offer.id))
  assert.equal(offer.minimum_spend, 0)
  assert.equal(offer.ends_at, 'infinity')
}
const result = { businessId: SOCARRAT_PROVIDER_ID, offerIds: publicOffers.map(item => item.id),
  profile: `https://www.latido.ch/negocios/${SOCARRAT_PROVIDER_ID}--socarrat-gastronomic-geneve`,
  offers: `https://www.latido.ch/card/negocio/${SOCARRAT_PROVIDER_ID}`,
  logo: SOCARRAT_BUSINESS.photo_url, published: true }
mkdirSync('output/latido-card/socarrat', { recursive: true })
writeFileSync('output/latido-card/socarrat/published.json', JSON.stringify(result, null, 2))
console.log(JSON.stringify(result, null, 2))
