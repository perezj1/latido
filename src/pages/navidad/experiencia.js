import { CHRISTMAS_CANTONS, searchChristmasCantons, getChristmasWhatsappUrl } from '../../lib/navidad.js'
import { RUTAS, LAGOS, CENTROS } from '../../lib/navidad-mapa.js'
import { openCookieSettings } from '../../lib/cookieConsent.js'
import { createScenes } from './escenas.js'

// Monta el comportamiento original de la referencia y libera todos sus recursos al salir.
export function mountChristmas(root, onNavigate) {
const $ = (s, r = root) => r.querySelector(s)
const { paintSky, clamp, lerp, range, easeInOut, esc, rng, f1, LP, lpGrid, tone, ramp, buildScene, moonSvg, buildRoom, chaletDetails } = createScenes($)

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
  ['¿Tengo que tener una cuenta en Latido?', 'No. Esta iniciativa está abierta a todas las personas hispanohablantes que pasen las fiestas en Suiza. No necesitas registrarte en Latido, ser miembro de una comunidad ni seguir ninguna cuenta en redes sociales.'],
  ['¿Puedo participar aunque no esté completamente solo o sola?', 'Claro. Puedes venir si estás lejos de tu familia, si te apetece conocer gente o si quieres compartir tus fiestas con alguien. También son bienvenidas las parejas y familias que quieran sumar compañía.'],
  ['¿Qué vamos a hacer en los grupos?', 'La idea es conocernos y proponer planes cerca: un café, un paseo, una cena compartida o una quedada en Navidad o Año Nuevo. Los planes y sus posibles gastos se acuerdan entre las personas del grupo; no hay un encuentro confirmado por el hecho de unirte.'],
  ['¿Por qué mi cantón aparece en preparación?', 'Estamos preparando los grupos con Road to Swiss. Cuando el enlace de tu cantón esté disponible, aquí aparecerá el botón para entrar en WhatsApp. Puedes guardar esta página y volver a consultarla.'],
  ['¿Y si vivo cerca de otro cantón?', 'Elige el cantón en el que te resulte más fácil encontrarte con otras personas. No tiene que ser necesariamente el de tu domicilio.'],
]
const PARTNER_EMAIL = 'info@latido.ch'
const PARTNER_MAIL_URL = `mailto:${PARTNER_EMAIL}?subject=${encodeURIComponent('Navidad · Quiero colaborar')}&body=${encodeURIComponent('Hola, me gustaría colaborar con «Estas fiestas, nadie solo».\n\nNombre o negocio:\nCantón y localidad:\nCómo me gustaría colaborar:\nTeléfono o email de contacto:\n')}`
const SHARE_URL = window.location.origin + '/navidad'

/* ================= Utilidades ================= */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = matchMedia('(pointer: fine)').matches
const NS = 'http://www.w3.org/2000/svg'
/* ================= Estrellas ================= */
function stars(el, n, seed) {
  if (!el) return
  const r = rng(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const z = r(), sz = (z < .85 ? .8 + r() * 1.2 : 1.8 + r() * 1.2).toFixed(1)
    s += `<i class="star" style="left:${(r() * 100).toFixed(2)}%;top:${(Math.pow(r(), 1.3) * 100).toFixed(2)}%;width:${sz}px;height:${sz}px;--t:${(2.5 + r() * 5).toFixed(1)}s;--d:${(-r() * 6).toFixed(1)}s"></i>`
  }
  el.innerHTML = s
}

/* ================= Nieve (canvas) ================= */
class Snow {
  constructor(canvas, density = 1) {
    this.c = canvas; this.ctx = canvas.getContext('2d'); this.density = density; this.t = 0; this.on = false; this.running = false; this.flakes = []
    const sp = document.createElement('canvas'); sp.width = sp.height = 32
    const g = sp.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16)
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32); this.sprite = sp
    this.resize()
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; if (this.on && !reduce) this.loop() }).observe(canvas)
  }
  resize() {
    const b = this.c.getBoundingClientRect(); this.dpr = Math.min(2, devicePixelRatio || 1)
    this.w = Math.max(1, b.width); this.h = Math.max(1, b.height)
    this.c.width = this.w * this.dpr; this.c.height = this.h * this.dpr
    const n = Math.round(Math.min(240, this.w * this.h / 6500 * this.density))
    this.flakes = Array.from({ length: n }, () => this.make(true))
    if (reduce) this.draw()
  }
  make(init) {
    const z = Math.pow(Math.random(), 1.7)
    return { x: Math.random() * this.w, y: init ? Math.random() * this.h : -12, z, r: .7 + z * 3.2, vy: .22 + z * 1.05, ph: Math.random() * 6.28, a: .35 + z * .55 }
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
      const wind = Math.sin(this.t * .00035) * .5 + .15
      for (const f of this.flakes) {
        f.y += f.vy * dt * .06
        f.x += (wind * (.3 + f.z) + Math.sin(this.t * .0011 + f.ph) * .28 * (.4 + f.z)) * dt * .06
        if (f.y > this.h + 12) Object.assign(f, this.make(false))
        if (f.x > this.w + 12) f.x = -12; else if (f.x < -12) f.x = this.w + 12
      }
      this.draw(); requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
}

/* ================= Portada ================= */
const scene = $('#scene'), layers = []
const SCENE = buildScene()
paintSky()
root.querySelectorAll('.moon').forEach(m => { m.innerHTML = moonSvg() })
const DEPTH = [['far', .1, .05], ['peak', .16, .1], ['mid', .26, .15], ['glow', .3, .2], ['via', .36, .25], ['town', .42, .3], ['forest', .6, .38], ['front', .86, .46]]
for (const [id, depth, delay] of DEPTH) {
  const div = document.createElement('div')
  div.className = 'layer' + (id === 'glow' ? ' layer-glow' : '')
  div.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" style="--d:${delay}s">${SCENE[id]}</svg>`
  scene.append(div); layers.push({ el: div, svg: div.firstChild, depth })
}
function fitScene() {
  const w = layers[0].el.clientWidth, h = layers[0].el.clientHeight
  const visW = 900 * w / h, focus = innerWidth < 760 ? 1110 : 1000
  const x0 = visW >= 1600 ? 0 : clamp(focus - visW * .55, 0, 1600 - visW)
  const vb = `${f1(x0)} 0 ${f1(Math.min(1600, visW))} 900`
  for (const l of layers) l.svg.setAttribute('viewBox', vb)
}
stars($('#stars-hero'), 130, 2); stars($('#stars-portal'), 90, 4); stars($('#stars-finder'), 70, 6); stars($('#stars-partners'), 40, 8); stars($('#stars-share'), 90, 10)

/* ================= La ventana: el chalet ================= */
chaletDetails($)

/* ================= El salón (lo que se ve al entrar por la ventana): amigos de picoteo, en low poly ================= */
const portalSnow = $('#snow-portal'), stage = $('#stage'), chalet = $('#chalet'), photo = $('#p-photo'), photoImg = photo.querySelector('.room')
photoImg.innerHTML = buildRoom()
const casL = $('#cas-l'), casR = $('#cas-r'), pTitle = $('#p-title'), pCopy = $('#p-copy'), pWords = [...$('#p-words').children], pSky = $('#p-sky')
const WIN = { x: 410, y: 330, w: 180, h: 200 }, CH = { w: 1000, h: 820 }
let P = {}
function fitPortal() {
  const W = stage.clientWidth, H = stage.clientHeight
  const mobile = W < 760
  const cw = mobile ? W * 1.45 : Math.min(W * .86, H * .9)
  const k = cw / CH.w, ch = CH.h * k
  const left = (W - cw) / 2
  // en móvil la ventana empieza ya a media pantalla, para que el zoom vaya recto hacia ella
  const top = mobile ? H * .57 - (WIN.y + WIN.h / 2) * k : H - ch + ch * .02
  chalet.style.width = cw + 'px'; chalet.style.height = ch + 'px'
  const ox = (WIN.x + WIN.w / 2) * k, oy = (WIN.y + WIN.h / 2) * k
  const w0 = WIN.w * k, h0 = WIN.h * k
  P = { W, H, k, ox, oy, cx0: left + ox, cy0: top + oy, w0, h0, Sf: Math.max(W / w0, H / h0) * 1.04 }
}
function updatePortal(p) {
  const { W, H, ox, oy, cx0, cy0, w0, h0, Sf } = P
  const open = easeInOut(range(p, .03, .2))
  casL.style.transform = `scaleX(${f1((1 - open) * 1000) / 1000})`
  casR.style.transform = `scaleX(${f1((1 - open) * 1000) / 1000})`
  const e = easeInOut(range(p, .12, .6)), s = Math.pow(Sf, e)
  const cx = lerp(cx0, W / 2, e), cy = lerp(cy0, H / 2, e)
  chalet.style.transform = `translate3d(${(cx - ox * s).toFixed(2)}px,${(cy - oy * s).toFixed(2)}px,0) scale(${s.toFixed(4)})`
  chalet.style.visibility = e > .995 ? 'hidden' : 'visible'
  chalet.style.opacity = (1 - range(e, .28, .72)).toFixed(3)
  const hw = w0 * s / 2, hh = h0 * s / 2
  photo.style.clipPath = `inset(${Math.max(0, cy - hh).toFixed(1)}px ${Math.max(0, W - cx - hw).toFixed(1)}px ${Math.max(0, H - cy - hh).toFixed(1)}px ${Math.max(0, cx - hw).toFixed(1)}px)`
  photoImg.style.transform = `scale(${(1.4 - .4 * e).toFixed(4)})`
  photo.style.setProperty('--glow', (1 - e * .95).toFixed(3))
  portalSnow.style.opacity = (1 - range(e, .35, .8)).toFixed(3)
  photo.style.setProperty('--scrim', range(p, .56, .7).toFixed(3))
  pSky.style.transform = `scale(${(1 + e * .5).toFixed(4)})`
  const t = range(p, .06, .2)
  pTitle.style.opacity = (1 - t).toFixed(3); pTitle.style.transform = `translateY(${(-60 * t).toFixed(1)}px)`
  const c = range(p, .6, .72)
  pCopy.style.opacity = c.toFixed(3); pCopy.style.transform = `translateY(${((1 - c) * 40).toFixed(1)}px)`
  pWords.forEach((w, i) => w.classList.toggle('on', p > .74 + i * .07))
}

/* ================= Gracias: frase que se ilumina ================= */
const quote = $('#quote')
;(function splitQuote() {
  const parts = []
  for (const node of [...quote.childNodes]) {
    if (node.nodeType === 3) node.textContent.split(/(\s+)/).forEach(t => parts.push(t.trim() ? `<span class="w">${esc(t)}</span>` : t))
    else parts.push(`<span class="w ${node.className}">${esc(node.textContent)}</span>`)
  }
  quote.innerHTML = parts.join('')
})()
const qWords = [...quote.querySelectorAll('.w')], duo = $('#duo'), steps = $('#steps')

/* ================= Bucle de scroll ================= */
const rays = $('#rays'), nav = $('#nav'), bar = $('#progress'), heroCopy = $('#hero-copy'), hero = $('#inicio'), sky = $('#sky'), moon = $('#moon'), floatCta = $('#float-cta'), portal = $('#portal')
let ptr = { x: 0, y: 0, tx: 0, ty: 0 }, lastY = -1, dirty = true, finderVisible = false
if (fine && !reduce) addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth - .5; ptr.ty = e.clientY / innerHeight - .5 }, { passive: true })
function frame() {
  const y = scrollY, vh = innerHeight
  ptr.x += (ptr.tx - ptr.x) * .06; ptr.y += (ptr.ty - ptr.y) * .06
  const moving = Math.abs(ptr.tx - ptr.x) > .0005 || Math.abs(ptr.ty - ptr.y) > .0005
  if (y !== lastY || moving || dirty) {
    lastY = y; dirty = false
    bar.style.transform = `scaleX(${(y / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4)})`
    nav.classList.toggle('is-solid', y > 40)
    floatCta.classList.toggle('show', y > vh * .9 && !finderVisible)
    // portada
    const hh = hero.offsetHeight
    if (y < hh + 50 && !reduce) {
      for (const l of layers) {
        const ty = y * (.62 - l.depth * .62), sc = 1 + (y / vh) * .14 * l.depth
        l.el.style.transform = `translate3d(${(ptr.x * -46 * l.depth).toFixed(2)}px,${(ty + ptr.y * -16 * l.depth).toFixed(2)}px,0) scale(${sc.toFixed(4)})`
      }
      sky.style.transform = `translate3d(0,${(y * .6).toFixed(1)}px,0)`
      moon.style.transform = `translate3d(${(ptr.x * -8).toFixed(2)}px,${(y * .55 + ptr.y * -6).toFixed(1)}px,0)`
      rays.style.translate = `${(ptr.x * -8).toFixed(2)}px ${(y * .55 + ptr.y * -6).toFixed(1)}px`
      heroCopy.style.transform = `translate3d(0,${(y * .38).toFixed(1)}px,0)`
      heroCopy.style.opacity = clamp(1 - y / (vh * .62)).toFixed(3)
    }
    // ventana
    const pr = portal.getBoundingClientRect()
    if (pr.top < vh && pr.bottom > 0) updatePortal(reduce ? 1 : clamp(-pr.top / Math.max(1, pr.height - vh)))
    // gracias
    const dr = duo.getBoundingClientRect()
    duo.style.setProperty('--p', range(vh * .92 - dr.top, 0, vh * .38).toFixed(3))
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
const mapEl = $('#map'), tip = $('#map-tip'), mapCard = $('#map-card'), panel = $('#panel'), chips = $('#chips'), count = $('#count'), empty = $('#empty'), q = $('#q'), qClear = $('#q-clear'), sel = $('#sel')
let selected = null
const ICON_MSG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>'
const ICON_ARROW = '<svg class="go-r" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>'
sel.insertAdjacentHTML('beforeend', CHRISTMAS_CANTONS.map(c => `<option value="${c.code}">${esc(c.name)} · ${c.code}</option>`).join(''))
mapEl.innerHTML = `<defs><linearGradient id="m-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3a6"/><stop offset="1" stop-color="#f0a24f"/></linearGradient><filter id="m-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`
  + `<g>${CHRISTMAS_CANTONS.map(c => `<path class="c" data-code="${c.code}" role="button" tabindex="0" aria-label="Ver grupo en el mapa de ${esc(c.name)}" d="${RUTAS[c.code]}"><title>${esc(c.name)}</title></path>`).join('')}</g>`
  + `<path class="lake" d="${LAGOS}"/><g id="m-sel" filter="url(#m-glow)"></g>`
  + `<g>${CHRISTMAS_CANTONS.map((c, i) => { const [x, y] = CENTROS[c.code]; return `<g data-l="${c.code}"><circle class="halo" style="--d:${(-(i * .37) % 3).toFixed(2)}s" cx="${x}" cy="${y}" r="6"/><circle class="dot" cx="${x}" cy="${y}" r="1.9"/></g>` }).join('')}</g>`
chips.innerHTML = CHRISTMAS_CANTONS.map(c => `<button type="button" class="chip christmas-canton" data-code="${c.code}" aria-pressed="false" aria-label="Ver grupo de ${esc(c.name)}"><b>${c.code}</b><span>${esc(c.name)}<small>${esc(c.local)}</small></span></button>`).join('')
const paths = [...mapEl.querySelectorAll('.c')], lightsMap = [...mapEl.querySelectorAll('[data-l]')], chipEls = [...chips.children]

function renderPanel(animate) {
  if (!selected) {
    panel.innerHTML = `<span class="win"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span><h3>Elige tu cantón <em>y enciende tu luz.</em></h3><p>Cada punto del mapa es un grupo de personas que también pasan las fiestas en Suiza. Toca el tuyo para ver cómo unirte.</p>`
  } else {
    const url = getChristmasWhatsappUrl(selected.code)
    panel.innerHTML = `<span class="pill${url ? ' ready' : ''}">${url ? 'Grupo disponible' : 'En preparación'}</span><h3>Estas fiestas en <em>${esc(selected.name)}</em></h3><p>${url ? 'Tu próximo «hola» está a un clic. Entra, preséntate y empieza a compartir planes.' : `Estamos preparando el grupo de ${esc(selected.name)} con Road to Swiss. Vuelve a esta página para consultar cuándo esté disponible.`}</p><small>Al unirte a un grupo de WhatsApp, tu número será visible para sus participantes.</small>`
      + (url ? `<a class="btn btn-wa" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ICON_MSG} Entrar en WhatsApp ${ICON_ARROW}</a>` : `<button type="button" class="btn btn-off" disabled>Grupo en preparación</button><span class="soon">El enlace estará disponible aquí.</span>`)
  }
  if (animate && !reduce) { panel.classList.remove('panel-in'); void panel.offsetWidth; panel.classList.add('panel-in') }
}
function render() {
  const found = new Set(searchChristmasCantons(q.value).map(c => c.code)), all = found.size === 26
  chipEls.forEach(b => { const c = b.dataset.code; b.hidden = !found.has(c); b.classList.toggle('sel', selected?.code === c); b.setAttribute('aria-pressed', selected?.code === c ? 'true' : 'false') })
  paths.forEach(p => { const c = p.dataset.code; p.classList.toggle('dim', !all && !found.has(c)); p.classList.toggle('match', !all && found.has(c)); p.classList.toggle('sel', selected?.code === c) })
  lightsMap.forEach(g => g.classList.toggle('dim-l', !all && !found.has(g.dataset.l)))
  $('#m-sel').innerHTML = selected ? `<path d="${RUTAS[selected.code]}" fill="url(#m-gold)" stroke="#fff3d6" stroke-width=".8" pointer-events="none"/>` : ''
  count.textContent = all ? 'Todos los cantones' : `${found.size} ${found.size === 1 ? 'cantón encontrado' : 'cantones encontrados'}`
  empty.hidden = found.size !== 0
  qClear.hidden = !q.value
  sel.value = selected?.code || ''
}
function selectCanton(code, { scroll = false } = {}) {
  const c = CHRISTMAS_CANTONS.find(x => x.code === (code || '').toUpperCase()) || null
  const changed = c?.code !== selected?.code
  selected = c
  const url = new URL(location.href)
  if (c) url.searchParams.set('canton', c.code); else url.searchParams.delete('canton')
  onNavigate(url.pathname + url.search + url.hash)
  render(); if (changed) renderPanel(true)
  if (scroll && c) requestAnimationFrame(() => {
    const r = panel.getBoundingClientRect()
    if (r.top < 70 || r.bottom > innerHeight) panel.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
    panel.focus({ preventScroll: true })
  })
}
listen(q, 'input', render)
listen(qClear, 'click', () => { q.value = ''; render(); q.focus() })
listen($('#empty-reset'), 'click', () => { q.value = ''; render(); q.focus() })
listen(sel, 'change', () => selectCanton(sel.value))
listen(chips, 'click', e => { const b = e.target.closest('.chip'); if (b) selectCanton(b.dataset.code, { scroll: true }) })
listen(mapEl, 'click', e => { const p = e.target.closest('.c'); if (p) selectCanton(p.dataset.code, { scroll: innerWidth < 1000 }) })
listen(mapEl, 'pointermove', e => {
  const p = e.target.closest('.c'); if (!p) { tip.classList.remove('show'); return }
  const c = CHRISTMAS_CANTONS.find(x => x.code === p.dataset.code), b = mapCard.getBoundingClientRect()
  tip.textContent = c.name; tip.style.left = (e.clientX - b.left) + 'px'; tip.style.top = (e.clientY - b.top) + 'px'; tip.classList.add('show')
})
listen(mapEl, 'pointerleave', () => tip.classList.remove('show'))
new IntersectionObserver(([e]) => { finderVisible = e.isIntersecting; dirty = true }, { threshold: .05 }).observe($('#cantones'))

/* ================= Frases que rotan ================= */
;(function rotor() {
  const items = [...$('#rotor').children]; let i = 0, timer = null
  if (reduce) return
  const next = () => { const a = items[i]; i = (i + 1) % items.length; const b = items[i]; a.classList.remove('on'); a.classList.add('out'); b.classList.remove('out'); b.classList.add('on'); setTimeout(() => a.classList.remove('out'), 1000) }
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(next, 2600) }).observe($('#rotor'))
})()

/* ================= Preguntas ================= */
$('#faq').innerHTML = FAQ.map(([qq, a], i) => `<div class="qa"><h3><button type="button" aria-expanded="false" aria-controls="qa-${i}" id="qb-${i}">${esc(qq)}<span class="pm" aria-hidden="true"></span></button></h3><div class="a" id="qa-${i}" role="region" aria-labelledby="qb-${i}"><div><p>${esc(a)}</p></div></div></div>`).join('')
listen($('#faq'), 'click', e => { const b = e.target.closest('button'); if (!b) return; const qa = b.closest('.qa'), open = !qa.classList.contains('open'); qa.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)) })

/* ================= Colaborar ================= */
$('#mail-cta').href = PARTNER_MAIL_URL
root.querySelectorAll('.opt').forEach(o => listen(o, 'pointermove', e => { const b = o.getBoundingClientRect(); o.style.setProperty('--x', (e.clientX - b.left) + 'px'); o.style.setProperty('--y', (e.clientY - b.top) + 'px') }))
listen($('#cookies'), 'click', () => openCookieSettings())

/* ================= Compartir ================= */
const shareBtn = $('#share-btn'), shareStatus = $('#share-status')
listen(shareBtn, 'click', async () => {
  shareStatus.textContent = ''
  if (navigator.share) {
    try { await navigator.share({ title: 'Estas fiestas, nadie solo · Latido × Road to Swiss', text: '¿Pasas las fiestas en Suiza? Encuentra compañía en tu cantón. Sin registro.', url: SHARE_URL }); return }
    catch (err) { if (err.name === 'AbortError') return }
  }
  try { await navigator.clipboard.writeText(SHARE_URL); shareStatus.textContent = 'Enlace copiado. Compártelo con quien pueda necesitarlo.' }
  catch {
    shareStatus.textContent = 'Puedes copiar el enlace que aparece aquí abajo.'
    if (!$('.manual')) { shareStatus.insertAdjacentHTML('afterend', `<label class="manual"><span class="sr-only">Enlace para compartir</span><input readonly value="${SHARE_URL}"></label>`); listen($('.manual input'), 'focus', e => e.target.select()) }
  }
})

/* ================= Arranque ================= */
const snows = [new Snow($('#snow-hero'), 1), new Snow($('#snow-portal'), .8), new Snow($('#snow-share'), .9)]
function resize() { paintSky(); fitScene(); fitPortal(); snows.forEach(s => s.resize()); dirty = true }
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120) })
fitScene(); fitPortal(); if (reduce) updatePortal(1)
selected = CHRISTMAS_CANTONS.find(x => x.code === (new URLSearchParams(location.search).get('canton') || '').toUpperCase()) || null
renderPanel(false); render()
requestAnimationFrame(frame)
const go = () => root.classList.add('is-loaded')
Promise.race([document.fonts?.ready || Promise.resolve(), new Promise(r => setTimeout(r, 900))]).then(() => requestAnimationFrame(() => requestAnimationFrame(go)))

listen(mapEl, 'keydown', e => { const p = e.target.closest('.c'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectCanton(p.dataset.code, {scroll:innerWidth < 1000}) } })

  return {
    syncLocation() {
      selected = CHRISTMAS_CANTONS.find(c => c.code === (new URLSearchParams(window.location.search).get('canton') || '').toUpperCase()) || null
      renderPanel(false); render()
    },
    destroy() {
      disposed = true
      events.abort()
      frames.forEach(id => window.cancelAnimationFrame(id))
      observers.forEach(observer => observer.disconnect())
      timeouts.forEach(id => window.clearTimeout(id))
      intervals.forEach(id => window.clearInterval(id))
    },
  }
}
