import { CHRISTMAS_CANTONS, getChristmasGroup, searchChristmasGroups, getChristmasWhatsappUrl } from '../../lib/navidad.js'
import { buildChristmasMap, ChristmasMapLights } from './mapa-navideno.js'
import { openCookieSettings } from '../../lib/cookieConsent.js'
import { createScenes } from './escenas.js'

// La experiencia original de la postal, con recursos ligados al montaje de React.
export function mountChristmas(root, onNavigate) {
const { esc, postScene, stampSvg, postmarkSvg } = createScenes()
  let disposed = false
  const events = new AbortController()
  const frames = new Set(), observers = new Set(), timeouts = new Set(), intervals = new Set()
  function listen(target, type, callback, options = {}) {
    target.addEventListener(type, callback, { ...options, signal:events.signal })
  }
  const addEventListener = (type, callback, options) => listen(window, type, callback, options)
  function requestAnimationFrame(callback) {
    if (disposed) return 0
    const id = window.requestAnimationFrame(time => { frames.delete(id); if (!disposed) callback(time) })
    frames.add(id); return id
  }
  function setTimeout(callback, delay) {
    if (disposed) return 0
    const id = window.setTimeout(() => { timeouts.delete(id); if (!disposed) callback() }, delay)
    timeouts.add(id); return id
  }
  function clearTimeout(id) { window.clearTimeout(id); timeouts.delete(id) }
  function setInterval(callback, delay) {
    if (disposed) return 0
    const id = window.setInterval(() => { if (!disposed) callback() }, delay)
    intervals.add(id); return id
  }
  function clearInterval(id) { window.clearInterval(id); intervals.delete(id) }
  function IntersectionObserver(callback, options) {
    const observer = new window.IntersectionObserver((...args) => { if (!disposed) callback(...args) }, options)
    observers.add(observer); return observer
  }
const FAQ = [
  ['¿Necesito registrarme?', 'No. Esta iniciativa está abierta a todas las personas hispanohablantes que pasen las fiestas en Suiza. No necesitas registrarte, ser miembro de una comunidad ni seguir ninguna cuenta en redes sociales.'],
  ['¿Puedo participar aunque no esté completamente solo o sola?', 'Claro. Puedes venir si estás lejos de tu familia, si te apetece conocer gente o si quieres compartir tus fiestas con alguien. También son bienvenidas las parejas y familias que quieran sumar compañía.'],
  ['¿Qué vamos a hacer en los grupos?', 'La idea es conocernos y proponer planes cerca: un café, un paseo, una cena compartida o una quedada en Navidad o Año Nuevo. Los planes y sus posibles gastos se acuerdan entre las personas del grupo; no hay un encuentro confirmado por el hecho de unirte.'],
  ['¿Por qué hay seis grupos y 26 cantones?', 'Agrupamos los cantones por zonas para que sea más fácil encontrar compañía cerca. Busca tu cantón o ciudad para ver qué grupo te corresponde, o elige directamente una de las seis zonas. Cualquier persona hispanohablante en Suiza puede participar.'],
  ['¿Y si vivo cerca de otro cantón?', 'Elige el cantón en el que te resulte más fácil encontrarte con otras personas. No tiene que ser necesariamente el de tu domicilio.'],
]
const PARTNER_EMAIL = 'info@latido.ch'
const PARTNER_MAIL_URL = `mailto:${PARTNER_EMAIL}?subject=${encodeURIComponent('Navidad · Quiero colaborar')}&body=${encodeURIComponent('Hola, me gustaría colaborar con «Estas fiestas, nadie solo».\n\nNombre o negocio:\nCantón y localidad:\nCómo me gustaría colaborar:\nTeléfono o email de contacto:\n')}`
const SHARE_URL = window.location.origin + '/navidad'

/* ================= Utilidades ================= */
const $ = (s, r = root) => r.querySelector(s)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const range = (v, a, b) => clamp((v - a) / (b - a))

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = matchMedia('(pointer: fine)').matches
$('#post-scene').innerHTML = postScene()
$('#stamp').innerHTML = stampSvg()
$('#pmark').innerHTML = postmarkSvg()

/* ================= Nieve (canvas) ================= */
class Snow {
  constructor(canvas, density = 1) {
    this.c = canvas; this.ctx = canvas.getContext('2d'); this.density = density; this.t = 0; this.on = false; this.running = false; this.flakes = []
    const sp = document.createElement('canvas'); sp.width = sp.height = 32
    const g = sp.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16)
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32); this.sprite = sp
    this.resize()
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; if (this.on && !reduce) this.loop() }).observe(canvas)
  }
  resize() {
    const b = this.c.getBoundingClientRect(); this.dpr = Math.min(2, devicePixelRatio || 1)
    this.w = Math.max(1, b.width); this.h = Math.max(1, b.height)
    this.c.width = this.w * this.dpr; this.c.height = this.h * this.dpr
    const n = Math.round(Math.min(110, this.w * this.h / 9000 * this.density))
    this.flakes = Array.from({ length: n }, () => this.make(true))
    if (reduce) this.draw()
  }
  make(init) {
    const z = Math.pow(Math.random(), 1.8)
    return { x: Math.random() * this.w, y: init ? Math.random() * this.h : -12, z, r: .6 + z * 2.4, vy: .18 + z * .8, ph: Math.random() * 6.28, a: .25 + z * .45 }
  }
  draw() {
    const { ctx } = this; ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.clearRect(0, 0, this.w, this.h)
    for (const f of this.flakes) { ctx.globalAlpha = f.a; const s = f.r * 2.6; ctx.drawImage(this.sprite, f.x - s / 2, f.y - s / 2, s, s) }
    ctx.globalAlpha = 1
  }
  loop() {
    if (this.running) return
    this.running = true
    let last = performance.now()
    const step = now => {
      if (!this.on) { this.running = false; return }
      const dt = Math.min(50, now - last); last = now; this.t += dt
      const wind = Math.sin(this.t * .0003) * .35 + .1
      for (const f of this.flakes) {
        f.y += f.vy * dt * .06
        f.x += (wind * (.3 + f.z) + Math.sin(this.t * .001 + f.ph) * .22 * (.4 + f.z)) * dt * .06
        if (f.y > this.h + 12) Object.assign(f, this.make(false))
        if (f.x > this.w + 12) f.x = -12; else if (f.x < -12) f.x = this.w + 12
      }
      this.draw(); requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
}

/* ================= Proyecto: frase que se ilumina ================= */
const quote = $('#quote')
;(function splitQuote() {
  const walker = document.createTreeWalker(quote, NodeFilter.SHOW_TEXT), nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  for (const node of nodes) {
    const parts = document.createDocumentFragment()
    node.textContent.split(/(\s+)/).forEach(text => {
      if (!text.trim()) { parts.append(document.createTextNode(text)); return }
      const word = document.createElement('span')
      word.className = 'w'; word.textContent = text; parts.append(word)
    })
    node.replaceWith(parts)
  }
})()
const qWords = [...quote.querySelectorAll('.w')], duo = $('#duo'), steps = $('#steps')

/* ================= Bucle de scroll ================= */
const nav = $('#nav'), bar = $('#progress'), hero = $('#inicio'), post = $('#post'), postWrap = $('#post-wrap'), floatCta = $('#float-cta')
let ptr = { x: 0, y: 0, tx: 0, ty: 0 }, lastY = -1, dirty = true, finderVisible = false, footVisible = false
if (fine && !reduce) listen(hero, 'pointermove', e => { const b = post.getBoundingClientRect(); ptr.tx = clamp((e.clientX - b.left) / b.width - .5, -1, 1); ptr.ty = clamp((e.clientY - b.top) / b.height - .5, -1, 1) }, { passive: true })
if (fine && !reduce) listen(hero, 'pointerleave', () => { ptr.tx = 0; ptr.ty = 0 })
function frame() {
  const y = scrollY, vh = innerHeight
  ptr.x += (ptr.tx - ptr.x) * .08; ptr.y += (ptr.ty - ptr.y) * .08
  const moving = Math.abs(ptr.tx - ptr.x) > .001 || Math.abs(ptr.ty - ptr.y) > .001
  if (y !== lastY || moving || dirty) {
    lastY = y; dirty = false
    bar.style.transform = `scaleX(${(y / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4)})`
    nav.classList.toggle('is-solid', y > 40)
    floatCta.classList.toggle('show', y > vh * .9 && !finderVisible && !footVisible)
    if (!reduce && y < hero.offsetHeight + 40) {
      post.style.setProperty('--rx', `${(ptr.y * -5).toFixed(2)}deg`)
      post.style.setProperty('--ry', `${(ptr.x * 7).toFixed(2)}deg`)
      postWrap.style.transform = `translate3d(0,${(y * -.08).toFixed(1)}px,0)`
    }
    const dr = duo.getBoundingClientRect()
    duo.style.setProperty('--p', range(vh * .92 - dr.top, 0, vh * .36).toFixed(3))
    const qr = quote.getBoundingClientRect(), qp = reduce ? 1 : range(vh * .88 - qr.top, 0, vh * .5 + qr.height * .4)
    const on = Math.round(qp * qWords.length)
    qWords.forEach((w, i) => w.classList.toggle('on', i < on))
    const sr = steps.getBoundingClientRect()
    steps.style.setProperty('--p', range(vh * .8 - sr.top, 0, sr.height * .9).toFixed(3))
  }
  requestAnimationFrame(frame)
}

/* ================= Aparición al hacer scroll ================= */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px', threshold: .12 })
root.querySelectorAll('[data-reveal]').forEach(el => io.observe(el))

/* ================= Buscador con mapa ================= */
const mapEl = $('#map'), panel = $('#panel'), empty = $('#empty'), q = $('#q'), qClear = $('#q-clear'), sel = $('#sel'), status = $('#search-status')
let selected = null, lastOptions = ''
mapEl.innerHTML = buildChristmasMap()
const mapLights = new ChristmasMapLights($('#map-fx'), mapEl, { requestAnimationFrame, IntersectionObserver, setTimeout, reduce })
const regions = [...mapEl.querySelectorAll('.xmas-map-region')]

function renderPanel(animate) {
  panel.hidden = !selected
  if (!selected) {
    panel.replaceChildren()
  } else {
    const url = getChristmasWhatsappUrl(selected.id)
    const cantons = selected.cantons.map(code => CHRISTMAS_CANTONS.find(c => c.code === code).name).join(', ')
    panel.innerHTML = `<span class="st">${stampSvg(selected.code)}</span><span class="pill${url ? ' ready' : ''}">${url ? 'Grupo disponible' : 'En preparación'}</span><h3>Estas fiestas en <em>${esc(selected.name)}</em></h3><p class="group-coverage">${selected.cantons.length > 1 ? 'Cantones de esta zona: ' : 'Cantón: '}${esc(cantons)}.</p><p>${url ? 'Tu próximo «hola» está a un clic. Cualquier persona hispanohablante en Suiza puede participar. Entra, preséntate y comparte un plan.' : 'Estamos preparando el grupo de esta zona. Vuelve a consultar esta página.'}</p><small>Al unirte a un grupo de WhatsApp, tu número será visible para sus participantes.</small>`
      + (url ? `<a class="btn btn-wa" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Entrar en WhatsApp</a>` : `<button type="button" class="btn btn-off" disabled>Grupo en preparación</button><span class="soon">El enlace estará disponible aquí.</span>`)
  }
  mapLights.resize()
  if (selected && animate && !reduce) { panel.classList.remove('panel-in'); void panel.offsetWidth; panel.classList.add('panel-in') }
}
function render() {
  const matches = searchChristmasGroups(q.value)
  const signature = matches.map(c => c.id).join('|')
  if (signature !== lastOptions) {
    sel.innerHTML = '<option value="">Elige tu zona</option>' + matches.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')
    lastOptions = signature
  }
  sel.disabled = matches.length === 0
  sel.value = matches.some(c => c.id === selected?.id) ? selected.id : ''
  empty.hidden = matches.length !== 0
  qClear.hidden = !q.value
  status.textContent = q.value.trim()
    ? `${matches.length} ${matches.length === 1 ? 'grupo encontrado' : 'grupos encontrados'}`
    : '6 grupos regionales para los 26 cantones de Suiza.'
  mapEl.classList.toggle('has-selection', Boolean(selected))
  mapEl.setAttribute('aria-label', selected ? `Mapa navideño de Suiza. Zona destacada: ${selected.name}.` : 'Mapa navideño de Suiza')
  regions.forEach(region => {
    const chosen = Boolean(selected?.cantons.includes(region.dataset.code))
    region.classList.toggle('is-selected', chosen)
    region.classList.toggle('is-muted', Boolean(selected && !chosen))
  })
  mapLights.focus(selected?.code, selected?.cantons)
}
function selectCanton(code, { scroll = false } = {}) {
  const c = getChristmasGroup(code)
  const changed = c?.id !== selected?.id
  selected = c
  const url = new URL(location.href)
  url.searchParams.delete('canton')
  if (c) url.searchParams.set('grupo', c.id); else url.searchParams.delete('grupo')
  onNavigate(url.pathname + url.search + url.hash)
  render(); if (changed) renderPanel(true)
  if (scroll && c) requestAnimationFrame(() => {
    const r = panel.getBoundingClientRect()
    if (r.top < 70 || r.bottom > innerHeight) panel.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
    panel.focus({ preventScroll: true })
  })
}
function selectSearchResult() {
  const matches = searchChristmasGroups(q.value)
  selectCanton(q.value.trim() && matches.length === 1 ? matches[0].id : '')
}
listen(q, 'input', selectSearchResult)
listen(qClear, 'click', () => { q.value = ''; selectSearchResult(); q.focus() })
listen($('#empty-reset'), 'click', () => { q.value = ''; selectSearchResult(); q.focus() })
listen(sel, 'change', () => selectCanton(sel.value))
new IntersectionObserver(([e]) => { finderVisible = e.isIntersecting; dirty = true }, { threshold: .05 }).observe($('#cantones'))
new IntersectionObserver(([e]) => { footVisible = e.isIntersecting; dirty = true }).observe($('.footer'))

/* ================= Frases que rotan ================= */
;(function rotor() {
  const items = [...$('#rotor').children]; let i = 0, timer = null
  if (reduce) return
  const next = () => { const a = items[i]; i = (i + 1) % items.length; const b = items[i]; a.classList.remove('on'); a.classList.add('out'); b.classList.remove('out'); b.classList.add('on'); setTimeout(() => a.classList.remove('out'), 1000) }
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(next, 2800) }).observe($('#rotor'))
})()

/* ================= Preguntas ================= */
$('#faq').innerHTML = FAQ.map(([qq, a], i) => `<div class="qa"><h3><button type="button" aria-expanded="false" aria-controls="qa-${i}" id="qb-${i}">${esc(qq)}<span class="pm" aria-hidden="true"></span></button></h3><div class="a" id="qa-${i}" role="region" aria-labelledby="qb-${i}"><div><p>${esc(a)}</p></div></div></div>`).join('')
listen($('#faq'), 'click', e => { const b = e.target.closest('button'); if (!b) return; const qa = b.closest('.qa'), open = !qa.classList.contains('open'); qa.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)) })

/* ================= Colaborar y cookies ================= */
$('#mail-cta').href = PARTNER_MAIL_URL
listen($('#cookies'), 'click', () => openCookieSettings())

/* ================= Compartir ================= */
const shareBtn = $('#share-btn'), shareStatus = $('#share-status')
listen(shareBtn, 'click', async () => {
  shareStatus.textContent = ''
  if (navigator.share) {
    try { await navigator.share({ title: 'Estas fiestas, nadie solo · Road to Swiss × Latido.ch', text: 'Una propuesta de aridondetoque (Road to Swiss), creada por Latido.ch para toda la comunidad hispanohablante en Suiza. Gratis y sin registro.', url: SHARE_URL }); return }
    catch (err) { if (err.name === 'AbortError') return }
  }
  try { await navigator.clipboard.writeText(SHARE_URL); shareStatus.textContent = 'Enlace copiado. Compártelo con quien pueda necesitarlo.' }
  catch {
    shareStatus.textContent = 'Puedes copiar el enlace que aparece aquí abajo.'
    if (!$('.manual')) { shareStatus.insertAdjacentHTML('afterend', `<label class="manual"><span class="sr-only">Enlace para compartir</span><input readonly value="${SHARE_URL}"></label>`); listen($('.manual input'), 'focus', e => e.target.select()) }
  }
})

/* ================= Arranque ================= */
const snows = reduce ? [] : [new Snow($('#snow-hero'), .5), new Snow($('#snow-share'), .45)]
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { snows.forEach(s => s.resize()); mapLights.resize(); dirty = true }, 120) })
function selectedFromLocation() {
  const params = new URLSearchParams(window.location.search)
  return getChristmasGroup(params.get('grupo') || params.get('canton') || '')
}
selected = selectedFromLocation()
renderPanel(false); render()
requestAnimationFrame(frame)
const go = () => root.classList.add('is-loaded')
Promise.race([document.fonts?.ready || Promise.resolve(), new Promise(r => setTimeout(r, 900))]).then(() => requestAnimationFrame(() => requestAnimationFrame(go)))


  return {
    syncLocation() {
      selected = selectedFromLocation()
      renderPanel(false); render()
    },
    destroy() {
      disposed = true
      root.classList.remove('is-loaded')
      events.abort()
      frames.forEach(id => window.cancelAnimationFrame(id))
      observers.forEach(observer => observer.disconnect())
      timeouts.forEach(id => window.clearTimeout(id))
      intervals.forEach(id => window.clearInterval(id))
    },
  }
}
