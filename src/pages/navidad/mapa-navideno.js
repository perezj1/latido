import { CHRISTMAS_CANTONS } from '../../lib/navidad.js'
import { RUTAS, LAGOS, CENTROS } from '../../lib/navidad-mapa.js'
import { RELIEVE, LUCES } from './mapa-relieve.js'

/*
 * Mapa navideño de Suiza en low poly.
 * - buildChristmasMap(): el SVG estático. El relieve (Jura, Meseta y Alpes con nieve, bosques y lagos, iluminado
 *   por la luna) viene ya calculado en mapa-relieve.js; lo genera scripts/generar-mapa-navideno.mjs.
 *   Cada cantón es un .xmas-map-region con su data-code, recortado con su contorno real.
 * - ChristmasMapLights: el canvas que va encima y le da vida: luces de los pueblos que titilan, el halo dorado
 *   (de toda Suiza o del cantón elegido), la estrella del cantón elegido, estrellas, una estrella fugaz y nieve.
 * El SVG solo se repinta al cambiar de cantón; todo lo que se mueve va en el canvas.
 */

const VIEW = { x: -4, y: -6, w: 360, h: 238 }

function random(seed) {
  return () => {
    seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6d2b79f5 | 0
    return (seed >>> 0) / 4294967296
  }
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const r1 = v => Math.round(v * 10) / 10
const escaped = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

function rings(d) {
  return d.split('M').filter(Boolean).map(part => {
    const n = part.match(/-?\d+(?:\.\d+)?/g).map(Number)
    return Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]])
  })
}
function inside(polys, x, y) {
  let hit = false
  for (const ring of polys) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j]
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit
    }
  }
  return hit
}
function edgeDist(polys, x, y) {
  let best = Infinity
  for (const ring of polys) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[j], [bx, by] = ring[i], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy
      const t = l ? clamp(((x - ax) * dx + (y - ay) * dy) / l) : 0
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy))
    }
  }
  return best
}
let shapeCache = null
function shapes() {
  shapeCache ||= CHRISTMAS_CANTONS.map(c => {
    const polys = rings(RUTAS[c.code]), pts = polys.flat()
    const box = { l: Math.min(...pts.map(p => p[0])), r: Math.max(...pts.map(p => p[0])), t: Math.min(...pts.map(p => p[1])), b: Math.max(...pts.map(p => p[1])) }
    return { code: c.code, name: c.name, polys, box, center: [r1((box.l + box.r) / 2), r1((box.t + box.b) / 2)] }
  })
  return shapeCache
}

// Piezas de la maqueta, en unidades del mapa (x, y es la base). La luna ilumina desde la izquierda.
const SYMBOLS = `
    <symbol id="xmas-map-p" viewBox="0 0 10 13" overflow="visible">
      <path d="M4.3 10.4h1.4v2.6H4.3z" fill="#3b2b21"/>
      <path d="M5 3 0 10.6h10Z" fill="#0f3a2b"/><path d="M5 3 0 10.6h5Z" fill="#2a6a4b"/>
      <path d="M5 0 1.3 5.8h7.4Z" fill="#134634"/><path d="M5 0 1.3 5.8H5Z" fill="#347a57"/>
      <path d="M5 0 3.5 2.3l.9-.3.6.7.7-.7.8.3Z" fill="#f6f3ea"/>
      <path d="M2.4 8.6 1.4 10l1.4-.4.9.6 1.3-.7 1.3.7.9-.6 1.4.4-1-1.4Z" fill="#e9ede4" opacity=".85"/>
    </symbol>
    <symbol id="xmas-map-h" viewBox="0 0 10 9" overflow="visible">
      <path d="M1.4 4.4h7.2V9H1.4z" fill="#a98d6c"/><path d="M1.4 4.4H5V9H1.4z" fill="#d8c4a2"/>
      <path d="M2.7 5.6h1.8v1.6H2.7z" fill="#ffd27a"/><path d="M6 5.8h1.3v1.3H6z" fill="#e6b45f" opacity=".8"/>
      <path d="M6.6 1.2h1.2v2.4H6.6z" fill="#6f5242"/>
      <path d="M0 4.8 5 .6l5 4.2Z" fill="#c3cdd5"/><path d="M0 4.8 5 .6v4.2Z" fill="#f7f4ec"/>
    </symbol>
    <symbol id="xmas-map-b1" viewBox="0 0 6 11" overflow="visible">
      <path d="M0 1.6h6V11H0z" fill="#93a0ab"/><path d="M0 1.6h3V11H0z" fill="#d8dee2"/><path d="M0 1.6 3 0l3 1.6Z" fill="#f6f3ec"/>
      <path d="M.8 3.2h.9v.9H.8zm1.4 0h.9v.9h-.9zm1.6 1.6h.9v.9h-.9zM.8 6.4h.9v.9H.8zm3 0h.9v.9h-.9zm-1.6 1.6h.9v.9h-.9z" fill="#ffd27a"/>
    </symbol>
    <symbol id="xmas-map-b2" viewBox="0 0 8 8" overflow="visible">
      <path d="M0 2h8v6H0z" fill="#a1907c"/><path d="M0 2h4v6H0z" fill="#e3d6c0"/><path d="M-.3 2.2 4 0l4.3 2.2Z" fill="#f6f3ec"/>
      <path d="M1 3.6h1v1H1zm1.6 0h1v1h-1zm2.4 0h1v1H5zM1 5.6h1v1H1zm4 0h1v1H5z" fill="#ffd27a"/>
    </symbol>
    <symbol id="xmas-map-b3" viewBox="0 0 5 14" overflow="visible">
      <path d="M0 1h5v13H0z" fill="#7f8f9b"/><path d="M0 1h2.5v13H0z" fill="#cbd3d8"/><path d="M0 1h5V0H0z" fill="#f6f3ec"/>
      <path d="M.6 2.4h.8v.8H.6zm1.3 1.6h.8v.8h-.8zm1.4-1.6h.8v.8h-.8zM.6 5.6h.8v.8H.6zm2.7 1.6h.8v.8h-.8zM1.9 8.8h.8v.8h-.8zM.6 10.4h.8v.8H.6zm2.7 0h.8v.8h-.8z" fill="#ffd27a"/>
    </symbol>`
const PIECE = { p: [4.5, 5.8], h: [4.8, 4.3], b1: [3, 5.5], b2: [4.2, 4.2], b3: [2.7, 7.6] }
const decor = list => list.map(([kind, x, y, s = 1]) => {
  const [w, h] = PIECE[kind]
  return `<use href="#xmas-map-${kind}" x="${r1(x - w * s / 2)}" y="${r1(y - h * s)}" width="${r1(w * s)}" height="${r1(h * s)}"/>`
}).join('')

const facets = list => list.map(([fill, d]) => `<path fill="${fill}" stroke="${fill}" stroke-width=".35" stroke-linejoin="round" d="${d}"/>`).join('')

export function buildChristmasMap() {
  const cantons = shapes()
  let svg = `<defs>
    <path id="xmas-map-lake" d="${LAGOS}"/>
    ${cantons.map(c => `<path id="xmas-map-shape-${c.code}" d="${RUTAS[c.code]}"/>`).join('')}
    <g id="xmas-map-all">${cantons.map(c => `<use href="#xmas-map-shape-${c.code}"/>`).join('')}</g>
    <clipPath id="xmas-map-lakes"><use href="#xmas-map-lake"/></clipPath>
    ${cantons.map(c => `<clipPath id="xmas-map-${c.code}"><use href="#xmas-map-shape-${c.code}"/></clipPath>`).join('')}
    ${cantons.map(c => { const [x, y] = CENTROS[c.code], rad = Math.max(c.box.r - c.box.l, c.box.b - c.box.t) * .75; return `<radialGradient id="xmas-map-warm-${c.code}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r1(rad)}"><stop stop-color="#ffcf7d" stop-opacity=".95"/><stop offset=".55" stop-color="#f3b45b" stop-opacity=".45"/><stop offset="1" stop-color="#e09a43" stop-opacity=".12"/></radialGradient>` }).join('')}
    ${SYMBOLS}
    <filter id="xmas-map-soft" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>`
  // Sombra y canto de la losa: Suiza parece una pieza con grosor
  svg += `<g class="xmas-map-base" aria-hidden="true"><use href="#xmas-map-all" transform="translate(2 9)" fill="#020d09" opacity=".55" filter="url(#xmas-map-soft)"/><use href="#xmas-map-all" transform="translate(0 3.2)" fill="#06170f"/><use href="#xmas-map-all" transform="translate(0 1.6)" fill="#0a2219"/></g>`
  svg += `<g class="xmas-map-regions">` + cantons.map(c => {
    const { land, lake, decor: pieces } = RELIEVE[c.code]
    const water = lake.length ? `<g clip-path="url(#xmas-map-lakes)">${facets(lake)}<use class="xmas-map-shore" href="#xmas-map-lake"/></g>` : ''
    const delay = (.15 + (c.center[0] / VIEW.w) * .9).toFixed(2), shape = `href="#xmas-map-shape-${c.code}"`
    return `<g class="xmas-map-region" data-code="${c.code}" style="--dl:${delay}s"><title>${escaped(c.name)}</title>`
      + `<g class="xmas-map-lift" style="transform-origin:${c.center[0]}px ${c.center[1]}px">`
      + `<g clip-path="url(#xmas-map-${c.code})">${facets(land)}${water}</g>`
      + `<g class="xmas-map-decor">${decor(pieces)}</g>`
      + `<use class="xmas-map-warm" ${shape} fill="url(#xmas-map-warm-${c.code})"/>`
      + `<use class="xmas-map-veil" ${shape}/>`
      + `<use class="xmas-map-edge" ${shape}/>`
      + `</g></g>`
  }).join('') + `</g>`
  return svg
}

/* ---------- la vida del mapa (canvas) ---------- */
function sprite(size, stops) {
  const c = document.createElement('canvas'); c.width = c.height = size
  const g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  stops.forEach(([o, col]) => gr.addColorStop(o, col))
  g.fillStyle = gr; g.fillRect(0, 0, size, size)
  return c
}

export class ChristmasMapLights {
  constructor(canvas, svg, { requestAnimationFrame, IntersectionObserver, setTimeout, reduce = false } = {}) {
    this.c = canvas; this.svg = svg; this.ctx = canvas.getContext('2d'); this.raf = requestAnimationFrame; this.later = setTimeout; this.reduce = reduce
    this.cantons = Object.fromEntries(shapes().map(c => [c.code, c]))
    this.paths = Object.fromEntries(Object.keys(this.cantons).map(code => [code, new Path2D(RUTAS[code])]))
    const rr = random(77)
    this.lights = LUCES.map(([code, x, y, cap]) => ({ code, x, y, cap: cap === 1 })).map(l => ({ ...l, ph: rr() * 6.28, sp: .0012 + rr() * .0022, flick: rr() < .18, on: .25 + (l.x / VIEW.w) * 1.25 + rr() * .3, warm: rr() }))
    this.glow = sprite(64, [[0, 'rgba(255,214,140,.95)'], [.25, 'rgba(255,190,100,.45)'], [1, 'rgba(255,170,80,0)']])
    this.flake = sprite(32, [[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']])
    this.focusCode = null; this.prevCode = null; this.focusAt = -1e9
    this.focusCodes = []; this.prevCodes = []
    this.started = false; this.t0 = 0; this.visible = false; this.running = false; this.sparks = []; this.meteor = null; this.nextMeteor = 4000
    this.resize()
    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting
      if (this.visible && !this.started) this.start()
      if (this.visible) this.loop()
    }, { threshold: .2 }).observe(svg)
  }

  start() {
    this.started = true; this.t0 = performance.now()
    this.svg.classList.add('is-on')
    if (this.reduce) { this.svg.classList.add('is-ready'); this.draw(1e9); return }
    this.later(() => this.svg.classList.add('is-ready'), 2400)
  }

  resize() {
    const cb = this.c.getBoundingClientRect(), sb = this.svg.getBoundingClientRect()
    this.dpr = Math.min(2, window.devicePixelRatio || 1)
    this.w = Math.max(1, cb.width); this.h = Math.max(1, cb.height)
    this.c.width = Math.round(this.w * this.dpr); this.c.height = Math.round(this.h * this.dpr)
    const k = Math.min(sb.width / VIEW.w, sb.height / VIEW.h)
    this.k = k
    this.ox = sb.left - cb.left + (sb.width - VIEW.w * k) / 2 - VIEW.x * k
    this.oy = sb.top - cb.top + (sb.height - VIEW.h * k) / 2 - VIEW.y * k
    // Estrellas solo en el cielo, fuera de Suiza
    const rr = random(31), n = Math.round(this.w * this.h / 2600), stars = []
    for (let i = 0; i < n * 3 && stars.length < n; i++) {
      const x = rr() * this.w, y = rr() * this.h, vx = (x - this.ox) / k, vy = (y - this.oy) / k
      if (Object.values(this.cantons).some(c => vx > c.box.l - 4 && vx < c.box.r + 4 && vy > c.box.t - 4 && vy < c.box.b + 6 && (inside(c.polys, vx, vy) || edgeDist(c.polys, vx, vy) < 6))) continue
      stars.push({ x, y, r: .4 + rr() * .9, ph: rr() * 6.28, sp: .0008 + rr() * .002 })
    }
    this.stars = stars
    this.flakes = Array.from({ length: Math.round(Math.min(70, this.w * this.h / 7000)) }, () => this.makeFlake(true))
    this.halo = { all: this.renderHalo(null), one: this.focusCode ? this.renderHalo(this.focusCodes) : null }
    if (this.reduce && this.started) this.draw(1e9)
  }

  renderHalo(selection) {
    const c = document.createElement('canvas'); c.width = this.c.width; c.height = this.c.height
    const g = c.getContext('2d'), codes = selection || Object.keys(this.paths)
    g.setTransform(this.dpr * this.k, 0, 0, this.dpr * this.k, this.dpr * this.ox, this.dpr * this.oy)
    const fill = code => {
      g.save()
      if (selection) { const [cx, cy] = this.cantons[code].center; g.translate(cx, cy - 3); g.scale(1.06, 1.06); g.translate(-cx, -cy) }
      g.fill(this.paths[code]); g.restore()
    }
    g.shadowColor = 'rgba(255,196,110,1)'; g.shadowBlur = (selection ? 16 : 22) * this.dpr; g.fillStyle = 'rgba(255,210,140,1)'
    codes.forEach(fill); codes.forEach(fill)
    g.shadowBlur = 0; g.globalCompositeOperation = 'destination-out'
    codes.forEach(fill)
    return c
  }

  makeFlake(init) {
    const z = Math.pow(Math.random(), 1.6)
    return { x: Math.random() * this.w, y: init ? Math.random() * this.h : -8, z, r: .5 + z * 1.9, vy: .12 + z * .5, ph: Math.random() * 6.28, a: .3 + z * .5 }
  }

  focus(code, codes = code ? [code] : []) {
    code = code || null
    if (code === this.focusCode && codes.join() === this.focusCodes.join()) return
    const regions = this.svg.querySelector('.xmas-map-regions')
    if (regions) codes.forEach(k => { const el = regions.querySelector(`[data-code="${k}"]`); if (el) regions.appendChild(el) }) // encima de sus vecinos
    this.prevCode = this.focusCode; this.focusCode = code; this.focusAt = performance.now()
    this.prevCodes = this.focusCodes; this.focusCodes = codes
    this.halo.prev = this.halo.one; this.halo.one = code ? this.renderHalo(codes) : null
    this.sparks = []
    if (this.reduce) this.draw(1e9); else this.loop()
  }

  // Lee la transformación real del cantón que sube o baja, para que sus luces lo sigan
  liftOf(code) {
    if (!code) return null
    const el = this.svg.querySelector(`[data-code="${code}"] .xmas-map-lift`)
    if (!el) return null
    const m = getComputedStyle(el).transform
    if (!m || m === 'none') return null
    const v = m.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi).map(Number)
    return { a: v[0], b: v[1], c: v[2], d: v[3], e: v[4], f: v[5], o: this.cantons[code].center }
  }

  loop() {
    if (this.running || this.reduce || !this.started) return
    this.running = true
    let last = performance.now()
    const step = now => {
      if (!this.visible) { this.running = false; return }
      const dt = Math.min(50, now - last); last = now
      this.update(dt, now); this.draw(now)
      this.raf(step)
    }
    this.raf(step)
  }

  update(dt, now) {
    const wind = Math.sin(now * .00025) * .3 + .08
    for (const f of this.flakes) {
      f.y += f.vy * dt * .06
      f.x += (wind * (.3 + f.z) + Math.sin(now * .001 + f.ph) * .18 * (.4 + f.z)) * dt * .06
      if (f.y > this.h + 8) Object.assign(f, this.makeFlake(false))
      if (f.x > this.w + 8) f.x = -8; else if (f.x < -8) f.x = this.w + 8
    }
    if (this.focusCode && this.sparks.length < 22 && Math.random() < dt / 90) {
      const [x, y] = CENTROS[this.focusCode]
      this.sparks.push({ x: x + (Math.random() - .5) * 6, y, vx: (Math.random() - .5) * .006, vy: -(.006 + Math.random() * .01), life: 0, max: 1400 + Math.random() * 1200, r: .5 + Math.random() * .9 })
    }
    for (const s of this.sparks) { s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt }
    this.sparks = this.sparks.filter(s => s.life < s.max)
    this.nextMeteor -= dt
    if (!this.meteor && this.nextMeteor < 0) {
      this.meteor = { x: this.w * (.15 + Math.random() * .6), y: this.h * (.04 + Math.random() * .16), life: 0, max: 900, dx: .32 + Math.random() * .15, dy: .1 + Math.random() * .06 }
      this.nextMeteor = 7000 + Math.random() * 7000
    }
    if (this.meteor) { this.meteor.life += dt; if (this.meteor.life > this.meteor.max) this.meteor = null }
  }

  draw(now) {
    const { ctx, dpr, k } = this
    const t = now - this.t0, intro = this.reduce ? 1 : clamp(t / 2200)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, this.w, this.h)
    // Estrellas
    ctx.fillStyle = '#fff8e6'
    for (const s of this.stars) {
      ctx.globalAlpha = (.25 + .55 * (this.reduce ? .6 : .5 + .5 * Math.sin(now * s.sp + s.ph))) * intro
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill()
    }
    // Estrella fugaz
    if (this.meteor) {
      const m = this.meteor, p = m.life / m.max, len = 60 * Math.sin(p * Math.PI), x = m.x + m.dx * m.life, y = m.y + m.dy * m.life
      const gr = ctx.createLinearGradient(x, y, x - len * m.dx * 3, y - len * m.dy * 3)
      gr.addColorStop(0, 'rgba(255,246,220,.9)'); gr.addColorStop(1, 'rgba(255,246,220,0)')
      ctx.globalAlpha = Math.sin(p * Math.PI); ctx.strokeStyle = gr; ctx.lineWidth = 1.2
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * m.dx * 3, y - len * m.dy * 3); ctx.stroke()
    }
    // Halo dorado: toda Suiza o solo el cantón elegido
    const since = now - this.focusAt, mixIn = this.reduce ? 1 : smooth(0, 700, since)
    const breathe = this.reduce ? .8 : .72 + .28 * Math.sin(now * .0016)
    ctx.globalCompositeOperation = 'lighter'
    const allA = this.focusCode ? (this.prevCode ? 0 : 1 - mixIn) : (this.prevCode ? mixIn : 1)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    if (allA > .01) { ctx.globalAlpha = allA * breathe * .55 * intro; ctx.drawImage(this.halo.all, 0, 0) }
    if (this.halo.one) { ctx.globalAlpha = mixIn * breathe * .9; ctx.drawImage(this.halo.one, 0, 0) }
    if (this.halo.prev && mixIn < 1) { ctx.globalAlpha = (1 - mixIn) * breathe * .9; ctx.drawImage(this.halo.prev, 0, 0) }
    // Luces de los pueblos
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    // Mientras el cantón sube o baja se lee su transformación; después se guarda y no se vuelve a leer
    if (since < 900 || !this.lifts || this.lifts.code !== this.focusCode) {
      const codes = new Set([...this.focusCodes, ...this.prevCodes])
      this.lifts = { code: this.focusCode, ...Object.fromEntries([...codes].map(code => [code, this.focusCodes.includes(code) || since < 900 ? this.liftOf(code) : null])) }
    }
    const lifts = this.lifts
    const place = (l) => {
      const m = lifts[l.code]
      if (!m) return [this.ox + l.x * k, this.oy + l.y * k]
      const dx = l.x - m.o[0], dy = l.y - m.o[1]
      return [this.ox + (m.o[0] + m.a * dx + m.c * dy + m.e) * k, this.oy + (m.o[1] + m.b * dx + m.d * dy + m.f) * k]
    }
    const scale = Math.max(.75, Math.min(1.3, k / 1.9))
    for (const l of this.lights) {
      const on = this.reduce ? 1 : smooth(l.on, l.on + .6, t / 1000)
      if (on <= 0) continue
      const chosen = this.focusCodes.includes(l.code), muted = this.focusCode && !chosen
      const back = .22 + .78 * mixIn
      const fade = muted ? 1 - .78 * mixIn : chosen ? (this.prevCode ? back : 1) : (this.prevCode && !this.focusCode ? back : 1)
      let tw = this.reduce ? .85 : .7 + .3 * Math.sin(now * l.sp + l.ph)
      if (l.flick && !this.reduce && Math.sin(now * .013 + l.ph * 3) > .93) tw *= .45
      const [x, y] = place(l), size = (l.cap ? 22 : 11) * scale * (chosen ? 1 + .35 * mixIn : 1)
      ctx.globalAlpha = on * fade * tw
      ctx.drawImage(this.glow, x - size / 2, y - size / 2, size, size)
      ctx.globalAlpha = on * fade * Math.min(1, tw + .2)
      ctx.fillStyle = l.cap ? '#fff4d6' : l.warm > .7 ? '#ffe9b8' : '#ffd88e'
      ctx.beginPath(); ctx.arc(x, y, (l.cap ? 1.6 : .8) * scale, 0, 6.283); ctx.fill()
    }
    // Estrella del cantón elegido y chispas que suben
    if (this.focusCode) {
      const capital = this.lights.find(l => l.code === this.focusCode && l.cap), [x, y] = place(capital)
      const pulse = this.reduce ? 1 : .85 + .15 * Math.sin(now * .004), rot = this.reduce ? 0 : now * .0004, R = 18 * scale * pulse * mixIn
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = .95 * mixIn
      const star = (len, wid) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? wid : len; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } ctx.closePath(); ctx.fill() }
      ctx.fillStyle = 'rgba(255,214,140,.35)'; star(R * 1.5, R * .22)
      ctx.rotate(Math.PI / 4); ctx.fillStyle = 'rgba(255,236,190,.5)'; star(R * .8, R * .16)
      ctx.restore()
      ctx.globalAlpha = mixIn; const g = 38 * scale * pulse; ctx.drawImage(this.glow, x - g / 2, y - g / 2, g, g)
      for (const s of this.sparks) {
        const m = lifts[this.focusCode], p = s.life / s.max
        const dx = s.x - (m ? m.o[0] : 0), dy = s.y - (m ? m.o[1] : 0)
        const sx = m ? this.ox + (m.o[0] + m.a * dx + m.c * dy + m.e) * k : this.ox + s.x * k
        const sy = m ? this.oy + (m.o[1] + m.b * dx + m.d * dy + m.f) * k : this.oy + s.y * k
        ctx.globalAlpha = Math.sin(p * Math.PI) * .9; ctx.fillStyle = '#ffe2a4'
        ctx.beginPath(); ctx.arc(sx, sy, s.r * scale, 0, 6.283); ctx.fill()
      }
    }
    ctx.globalCompositeOperation = 'source-over'
    // Nieve
    if (!this.reduce) {
      for (const f of this.flakes) { ctx.globalAlpha = f.a; const s = f.r * 2.6; ctx.drawImage(this.flake, f.x - s / 2, f.y - s / 2, s, s) }
    }
    ctx.globalAlpha = 1
  }
}
