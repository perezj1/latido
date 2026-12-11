// Ilustraciones originales de la plantilla facilitada; sin entradas de usuarios.
export function createScenes($) {
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const range = (v, a, b) => clamp((v - a) / (b - a))
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]))
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const f1 = n => Math.round(n * 10) / 10

/* ================= Low poly: polígonos facetados con luz ================= */
const hexRgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }
const rgbHex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('')
const mix = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((v, i) => v + (B[i] - v) * t)) }
// k > 0 aclara (hacia hi), k < 0 oscurece (hacia lo)
const tone = (c, k, hi = '#ffffff', lo = '#080722') => k >= 0 ? mix(c, hi, Math.min(k, 1)) : mix(c, lo, Math.min(-k, 1))
function ramp(stops, t) {
  t = clamp(t)
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const [a, ca] = stops[i - 1], [b, cb] = stops[i]; return mix(ca, cb, (t - a) / ((b - a) || 1)) }
  return stops[stops.length - 1][1]
}
const pd = pts => 'M' + pts.map(p => `${f1(p[0])} ${f1(p[1])}`).join('L') + 'Z'
// cada faceta lleva un trazo de su mismo color para que no se vean costuras entre polígonos
const tri = (pts, c) => `<path d="${pd(pts)}" fill="${c}" stroke="${c}"/>`
const LP = (inner, w = .9) => `<g stroke-width="${w}" stroke-linejoin="round">${inner}</g>`
const cen = pts => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]
const LPR = rng(5)

// Douglas-Peucker: deja solo los vértices que dan forma (picos, collados)
function simplify(pts, tol) {
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1
  const st = [[0, pts.length - 1]]
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1
    const [x0, y0] = pts[a], [x1, y1] = pts[b], L = Math.hypot(x1 - x0, y1 - y0) || 1
    for (let i = a + 1; i < b; i++) { const d = Math.abs((y1 - y0) * pts[i][0] - (x1 - x0) * pts[i][1] + x1 * y0 - y1 * x0) / L; if (d > md) { md = d; mi = i } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]) }
  }
  return pts.filter((_, i) => keep[i])
}
function densify(pts, step) {
  const out = [pts[0]]
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step))
    for (let k = 1; k <= n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n])
  }
  return out
}
// triangula la franja entre dos líneas ordenadas por x
function strip(A, B) {
  const out = []; let i = 0, k = 0
  while (i < A.length - 1 || k < B.length - 1) {
    if (k >= B.length - 1 || (i < A.length - 1 && A[i + 1][0] <= B[k + 1][0])) { out.push([A[i], B[k], A[i + 1]]); i++ }
    else { out.push([A[i], B[k], B[k + 1]]); k++ }
  }
  return out
}
const lpCrest = (pts, tol = 6) => simplify(pts, tol)

// Relleno facetado bajo una línea (montañas, colinas, paredes). La luz de la luna viene de la derecha:
// las laderas que bajan hacia la derecha se aclaran y las que suben se oscurecen.
function lpLand(ridgePts, o = {}) {
  const { bottom = 960, tol = 6, step = 64, rows = 4, seed = 1, stops = [[0, '#6d5bb0'], [1, '#2a2168']], light = .32, jit = .05, snowY = -1e9, snowD = -1, snowJ = 40, snow = ['#f4f1ff', '#a89fe0'], ease = 1.5, hi, lo, color } = o
  const r = rng(seed)
  const crest = densify(simplify(ridgePts, tol), step)
  const x0 = crest[0][0], x1 = crest[crest.length - 1][0]
  const R = [crest]
  for (let j = 1; j <= rows; j++) {
    const t = Math.pow(j / rows, ease), sp = step * (1 + j * .4), n = Math.max(2, Math.round((x1 - x0) / sp)), row = []
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n + (i > 0 && i < n ? (r() - .5) * sp * .55 : 0)
      const yr = yAt(crest, x), gap = bottom - yr
      row.push([x, j === rows ? bottom : yr + gap * (t + (r() - .5) * .45 / rows)])
    }
    R.push(row)
  }
  let s = ''
  for (let j = 0; j < rows; j++) for (const t of strip(R[j], R[j + 1])) {
    const [cx, cy] = cen(t), yr = yAt(crest, cx), d = clamp((cy - yr) / Math.max(1, bottom - yr))
    const win = 24 + d * 140, sl = (yAt(ridgePts, cx + win) - yAt(ridgePts, cx - win)) / (2 * win)
    const k = clamp(sl * 1.8, -1, 1) * light * (1 - d * .55) + (r() - .5) * jit * 2
    let c
    if (cy < snowY + (r() - .5) * snowJ || d < snowD + (r() - .5) * .05) c = tone(mix(snow[1], snow[0], clamp(.5 + sl * 2.4)), (r() - .5) * .08, hi, lo)
    else c = tone(color ? color(cx, cy, d) : ramp(stops, d), k, hi, lo)
    s += tri(t, c)
  }
  return s
}

// Franja facetada entre dos líneas (nieve sobre tejados y repisas)
function lpBand(top, bot, o = {}) {
  const { step = 50, lump = 0, seed = 1, col = ['#f3f0ff', '#cdc7f4'], jit = .04 } = o
  const r = rng(seed)
  const A = densify(top, step).map((p, i, a) => i && i < a.length - 1 ? [p[0], p[1] - r() * lump] : p)
  const B = densify(bot, step * 1.3)
  let s = ''
  for (const t of strip(A, B)) { const up = t.filter(p => A.includes(p)).length === 2; s += tri(t, tone(up ? col[0] : col[1], (r() - .5) * jit * 2)) }
  return s
}

// Rejilla de triángulos (cielo, paredes, suelo)
function lpGrid(x0, y0, w, h, cell, color, seed, j = .7) {
  const r = rng(seed), cols = Math.max(2, Math.round(w / cell)), rows = Math.max(2, Math.round(h / (cell * .86))), P = []
  for (let y = 0; y <= rows; y++) {
    const row = []
    for (let x = 0; x <= cols; x++) row.push([x0 + w * x / cols + (x > 0 && x < cols ? (r() - .5) * w / cols * j : 0), y0 + h * y / rows + (y > 0 && y < rows ? (r() - .5) * h / rows * j : 0)])
    P.push(row)
  }
  let s = ''
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const a = P[y][x], b = P[y][x + 1], c = P[y + 1][x + 1], d = P[y + 1][x]
    for (const t of (x + y) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) { const [cx, cy] = cen(t); s += tri(t, color(cx, cy, r)) }
  }
  return s
}

// Volumen facetado (cabezas, frutas, cojines, la luna): anillo exterior, anillo interior y centro,
// sombreado según hacia dónde mira cada faceta respecto a un punto de luz.
function lpDome(cx, cy, rx, ry, col, o = {}) {
  const { n = 9, rot = -Math.PI / 2, light = [cx + rx, cy - ry], lz = 200, amt = .26, jit = .03, r = LPR, hi = '#ffffff', lo = '#080722', outline } = o
  const out = outline || Array.from({ length: n }, (_, i) => { const a = rot + (i + (r() - .5) * .3) * 2 * Math.PI / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] })
  const L = Math.hypot(light[0] - cx, light[1] - cy, lz), l = [(light[0] - cx) / L, (light[1] - cy) / L, lz / L]
  const ox = l[0] * rx * .16, oy = l[1] * ry * .16
  const inner = out.map(([x, y]) => [cx + ox + (x - cx) * .55, cy + oy + (y - cy) * .55]), c0 = [cx + ox * 1.6, cy + oy * 1.6]
  let s = ''
  for (let i = 0; i < out.length; i++) {
    const j = (i + 1) % out.length
    for (const t of [[out[i], out[j], inner[j]], [out[i], inner[j], inner[i]], [inner[i], inner[j], c0]]) {
      const [gx, gy] = cen(t), vx = (gx - cx) / rx, vy = (gy - cy) / ry, m = Math.min(.97, Math.hypot(vx, vy) * 1.12), nn = Math.hypot(vx, vy) || 1
      const b = vx / nn * m * l[0] + vy / nn * m * l[1] + Math.sqrt(1 - m * m) * l[2]
      s += tri(t, tone(col, (b - .55) * amt * 2.4 + (r() - .5) * jit * 2, hi, lo))
    }
  }
  return s
}

// Pino low poly: capas con cara en sombra (izquierda) y cara iluminada (derecha); nieve en las puntas
function lpPine(x, yb, h, w, o = {}) {
  const { t = 4, dark = '#0e1040', lit = '#2a2f78', snow = 1, sDark = '#8f88cf', sLit = '#e9e6ff', trunk = '#0c0a26', r = LPR } = o
  const tw = Math.max(1.5, w * .06), base = i => yb - h + h * .9 * (i / t), half = i => (w / 2) * (.3 + .7 * i / t)
  let s = tri([[x - tw, yb - h * .14], [x + tw, yb - h * .14], [x + tw, yb], [x - tw, yb]], trunk)
  for (let i = t; i >= 1; i--) {
    const yB = base(i), hw = half(i), yT = i === 1 ? yb - h : base(i - 1) - h * .9 / t * .62
    const A = [x, yT], Lp = [x - hw, yB], Rp = [x + hw, yB], M = [x + hw * .06, yB + h * .022]
    const up = (1 - i / t) * .1 + (r() - .5) * .05
    s += tri([A, Lp, M], tone(dark, up)) + tri([A, M, Rp], tone(lit, up))
    if (i <= snow) {
      const f = .34 + r() * .12, SL = [x - hw * f * 1.15, yT + (yB - yT) * f], SR = [x + hw * f * .95, yT + (yB - yT) * f * .9], SM = [x + hw * .04, yT + (yB - yT) * f * .72]
      s += tri([A, SL, SM], sDark) + tri([A, SM, SR], sLit)
    }
  }
  return s
}

// Casa en vista 3/4: fachada con hastial, pared lateral iluminada y faldón nevado
function lpHouse(x, yb, w, h, rh, o = {}) {
  const { r = LPR, dep = w * .5, wall = '#1a154c', side = '#2b2570', snowL = '#ebe7ff', snowD = '#a9a1e0', cols, rows = 1, chimney = r() < .5, lights = false } = o
  const dx = dep * .7, dy = -dep * .32, top = yb - h, ax = x + w / 2, ay = top - rh, ov = w * .08, sink = 30
  let s = tri([[x + w, yb + sink], [x + w, top], [x + w + dx, top + dy], [x + w + dx, yb + sink + dy]], side)
  const nWin = cols ?? (w > 40 ? 2 + (r() < .4 ? 1 : 0) : 1), ww = Math.max(5, w * .12), wh = ww * 1.25
  // ventanas en la pared lateral
  for (const u of dep > 26 ? [.3, .68] : [.45]) {
    if (r() < .3) continue
    const bx = x + w + dx * u, by = top + dy * u + h * .3, vx = dx * .2, vy = dy * .2
    s += `<path class="tw" style="--t:${(3 + r() * 6).toFixed(1)}s;--d:${(-r() * 6).toFixed(1)}s" d="${pd([[bx, by], [bx + vx, by + vy], [bx + vx, by + vy + wh], [bx, by + wh]])}" fill="#f0b463"/>`
  }
  // faldón derecho del tejado (dos facetas de nieve) y su canto
  const a1 = [ax, ay], e1 = [x + w + ov, top + ov * .7], a2 = [ax + dx, ay + dy], e2 = [e1[0] + dx, e1[1] + dy]
  s += tri([a1, e1, e2], tone(snowL, -.05)) + tri([a1, e2, a2], snowL) + tri([e1, e2, [e2[0], e2[1] + 3], [e1[0], e1[1] + 3]], '#0b0826')
  if (chimney) {
    const p = [ax + (e1[0] - ax) * .45 + dx * .55, ay + (e1[1] - ay) * .45 + dy * .55], cw = Math.max(4, w * .1), chh = rh * .55
    s += tri([[p[0] - cw / 2, p[1] + 4], [p[0] - cw / 2, p[1] - chh], [p[0] + cw / 2, p[1] - chh], [p[0] + cw / 2, p[1] + 4]], wall)
    s += tri([[p[0] + cw / 2, p[1] + 4], [p[0] + cw / 2, p[1] - chh], [p[0] + cw, p[1] - chh - cw * .25], [p[0] + cw, p[1] + 4 - cw * .25]], side)
    s += tri([[p[0] - cw / 2 - 1, p[1] - chh], [p[0] + cw / 2, p[1] - chh - 3], [p[0] + cw + 1, p[1] - chh - cw * .25], [p[0] + cw / 2, p[1] - chh + 1]], snowL)
  }
  // fachada con su hastial
  s += tri([[x, yb + sink], [x, top], [ax, ay], [x + w, top], [x + w, yb + sink]], wall)
  // nieve en los bordes del hastial
  const bt = Math.max(2.5, rh * .16)
  s += tri([[x - ov, top + ov * .7], [ax, ay - 1.5], [ax, ay + bt], [x - ov + bt * .7, top + ov * .7 + bt * .5]], snowD)
  s += tri([[ax, ay - 1.5], e1, [e1[0] - bt * .7, e1[1] + bt * .5], [ax, ay + bt]], tone(snowL, -.02))
  // ventanas de la fachada, cálidas
  for (let k = 0; k < rows; k++) for (let i = 0; i < nWin; i++) {
    if (rows === 1 && r() < .18) continue
    const wx = x + (w / (nWin + 1)) * (i + 1) - ww / 2, wy = top + (rows === 1 ? h * .32 : h * (.18 + k * .42))
    s += `<circle cx="${f1(wx + ww / 2)}" cy="${f1(wy + wh / 2)}" r="${f1(ww * 2.4)}" fill="url(#g-wglow)"/>`
    s += `<rect class="tw" style="--t:${(3 + r() * 6).toFixed(1)}s;--d:${(-r() * 6).toFixed(1)}s" x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="#ffcf7d"/>`
  }
  if (lights) for (let k = 0; k <= 12; k++) {
    const tt = k / 12, lx = x - ov + (w + ov * 2) * tt, ly = top - rh * (1 - Math.abs(tt - .5) * 2) + 3
    s += `<rect x="${f1(lx - 1.6)}" y="${f1(ly - 1.6)}" width="3.2" height="3.2" transform="rotate(45 ${f1(lx)} ${f1(ly)})" fill="${k % 2 ? '#ffd58a' : '#ff9a6b'}"/>`
  }
  return s
}

// La luna, facetada
function moonSvg() {
  const r = rng(61), L = { light: [-38, -44], lz: 40, hi: '#fffdf6', lo: '#b2925e', r }
  let s = lpDome(0, 0, 50, 50, '#f5e6c4', { n: 14, amt: .3, jit: .015, ...L })
  for (const [x, y, rr] of [[15, -12, 9], [-9, 17, 7], [21, 19, 5], [-23, -5, 4]]) s += lpDome(x, y, rr, rr, '#e6d0a2', { n: 6, amt: .22, jit: .01, ...L, lz: 24 })
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true">${LP(s, .4)}</svg>`
}
/* ================= Dibujo procedural (montañas, pinos, casas) ================= */
function ridge({ seed, base, peaks = [], rough = 12, step = 8, from = -80, to = 1680 }) {
  const r = rng(seed), ph = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28], pts = []
  for (let x = from; x <= to; x += step) {
    let y = base
    for (const p of peaks) { const d = Math.abs(x - p.x) / p.w; if (d < 1) y -= p.a * Math.pow(1 - d, p.s || 1.5) }
    y += Math.sin(x * .0042 + ph[0]) * rough * 1.5 + Math.sin(x * .011 + ph[1]) * rough * .8 + Math.sin(x * .029 + ph[2]) * rough * .42 + Math.sin(x * .067 + ph[3]) * rough * .18 + (r() - .5) * rough * .3
    pts.push([x, y])
  }
  return pts
}
const yAt = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return x1 === x0 ? y1 : y0 + (y1 - y0) * (x - x0) / (x1 - x0) } return pts[pts.length - 1][1] }
const line = (pts, col, op, w) => `<path d="M${pts.map(p => `${f1(p[0])} ${f1(p[1])}`).join('L')}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-linejoin="round"/>`

function buildScene() {
  const r = rng(11)
  const far = ridge({ seed: 3, base: 640, rough: 9, peaks: [{ x: 90, a: 90, w: 240 }, { x: 420, a: 70, w: 200 }, { x: 760, a: 150, w: 260, s: 1.7 }, { x: 1480, a: 230, w: 300, s: 1.6 }, { x: 1600, a: 150, w: 220 }] })
  const mid = ridge({ seed: 7, base: 708, rough: 11, peaks: [{ x: 260, a: 80, w: 320 }, { x: 700, a: 60, w: 240 }, { x: 1380, a: 120, w: 330, s: 1.3 }] })
  const town = ridge({ seed: 21, base: 610, rough: 7, step: 6, peaks: [{ x: 975, a: -250, w: 190, s: .9 }, { x: 660, a: 30, w: 200 }, { x: 1360, a: 26, w: 260 }] })
  const forest = ridge({ seed: 5, base: 790, rough: 8, step: 6, peaks: [{ x: 1200, a: 20, w: 400 }] })
  const fg = ridge({ seed: 9, base: 872, rough: 7, peaks: [{ x: 0, a: 70, w: 420, s: 1.1 }, { x: 1600, a: 80, w: 460, s: 1.1 }] })

  const defs = `<defs>
    <radialGradient id="g-wglow"><stop offset="0" stop-color="#ffc06a" stop-opacity=".55"/><stop offset="1" stop-color="#ffc06a" stop-opacity="0"/></radialGradient>
    <radialGradient id="g-warm"><stop offset="0" stop-color="#ffa860" stop-opacity=".5"/><stop offset=".5" stop-color="#ff8a4f" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a4f" stop-opacity="0"/></radialGradient>
    <linearGradient id="g-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></linearGradient>
  </defs>`

  const L = {}
  // Montañas lejanas con las cumbres nevadas
  L.far = defs + LP(lpLand(far, { bottom: 960, seed: 3, step: 66, rows: 4, stops: [[0, '#9d8fdc'], [.3, '#6a59ad'], [1, '#3a2f80']], light: .34, snowY: 545, snow: ['#f6f1ff', '#ab9fe2'] }))
  // El pico: la cara derecha la ilumina la luna
  const peak = [[860, 720], [960, 590], [1010, 548], [1052, 470], [1088, 380], [1120, 300], [1146, 236], [1168, 192], [1180, 172], [1194, 186], [1210, 226], [1226, 258], [1242, 300], [1276, 362], [1310, 420], [1362, 470], [1432, 540], [1512, 600], [1580, 650], [1640, 720]]
  L.peak = LP(lpLand(peak, { bottom: 730, seed: 17, tol: 2, step: 44, rows: 6, ease: 1.35, stops: [[0, '#8a78cc'], [.5, '#4a3c97'], [1, '#2a2068']], light: .55, jit: .04, snowY: 430, snowJ: 70, snow: ['#fbf8ff', '#9c90d8'] }))
    + line(peak.slice(8, 15), '#fff', .5, 2) + `<ellipse cx="1220" cy="690" rx="520" ry="70" fill="#8f7fd0" opacity=".26"/>`
  L.mid = `<ellipse class="mist" cx="700" cy="700" rx="900" ry="60" fill="#a99ae0" opacity=".16"/>` + LP(lpLand(mid, { bottom: 960, seed: 8, step: 72, rows: 4, stops: [[0, '#4a3f95'], [1, '#1f1955']], light: .3 })) + `<ellipse class="mist" style="animation-duration:34s;animation-direction:alternate-reverse" cx="1100" cy="760" rx="800" ry="46" fill="#b9aceb" opacity=".12"/>`
  L.glow = `<ellipse cx="1330" cy="610" rx="360" ry="220" fill="url(#g-warm)"/><ellipse cx="660" cy="640" rx="250" ry="160" fill="url(#g-warm)"/><ellipse cx="975" cy="690" rx="200" ry="120" fill="url(#g-warm)"/>`

  // Viaducto con arcos facetados y su tren
  const deck = 644, vx0 = 770, vx1 = 1180
  let via = `<g class="train">`
  for (let c = 0; c < 4; c++) {
    const cx = c * 68
    via += `<rect x="${cx}" y="${deck - 19}" width="64" height="18" fill="#a01d30"/><rect x="${cx}" y="${deck - 19}" width="64" height="5" fill="#c8384c"/>`
    for (let k = 0; k < 6; k++) via += `<rect x="${cx + 6 + k * 9.6}" y="${deck - 12}" width="6" height="6" fill="#ffd27a"/>`
  }
  via += `<circle cx="${4 * 68 - 3}" cy="${deck - 8}" r="2.6" fill="#fff6d0"/><path d="M${4 * 68 - 2} ${deck - 10}L${4 * 68 + 90} ${deck - 22}L${4 * 68 + 90} ${deck + 6}Z" fill="url(#g-beam)"/></g>`
  let arches = `M${vx0} ${deck}H${vx1}V900H${vx0}Z`
  const span = (vx1 - vx0) / 7
  for (let i = 0; i < 7; i++) {
    const a = vx0 + i * span + 9, b = vx0 + (i + 1) * span - 9, rad = (b - a) / 2, cy = deck + 26 + rad, mx = (a + b) / 2
    arches += `M${f1(a)} 900V${f1(cy)}` + [1, 2, 3, 4, 5].map(k => { const an = Math.PI - k * Math.PI / 6; return `L${f1(mx + Math.cos(an) * rad)} ${f1(cy - Math.sin(an) * rad)}` }).join('') + `L${f1(b)} ${f1(cy)}V900Z`
  }
  via += `<path fill-rule="evenodd" fill="#1d1852" d="${arches}"/><rect x="${vx0}" y="${deck}" width="${vx1 - vx0}" height="5" fill="#6f68b8" opacity=".75"/>`
  L.via = via

  // Pueblo: colinas, casas y un chalet grande
  let town$ = LP(lpLand(town, { bottom: 960, seed: 22, step: 60, rows: 4, stops: [[0, '#2a2468'], [1, '#0e0b34']], light: .28 }))
  town$ += line(lpCrest(town), '#a9a3e8', .35, 2)
  const lots = []
  for (let x = 1190; x < 1600; x += 40 + r() * 30) if (Math.abs(x - 1300) > 60) lots.push(x)
  for (const x of lots) { const w = 26 + r() * 26, yb = yAt(town, x + w / 2) + 4; town$ += lpHouse(x, yb, w, 20 + r() * 20, 14 + r() * 12, { r }) }
  town$ += lpHouse(1252, yAt(town, 1310) + 6, 116, 66, 36, { r, dep: 64, cols: 4, rows: 2, chimney: true, lights: true })
  L.town = LP(town$, .6)

  // Bosque
  let trees = LP(lpLand(forest, { bottom: 960, seed: 6, step: 80, rows: 3, stops: [[0, '#1d1f5c'], [1, '#0b0c34']], light: .2 }))
  for (let x = -60; x < 1680; x += 14 + r() * 24) {
    const h = 46 + r() * 90, w = h * (.44 + r() * .12), yb = yAt(forest, x) + 18
    trees += lpPine(x, yb, h, w, { t: 3, dark: '#0c0e38', lit: '#232870', snow: 1, sDark: '#6d67b5', sLit: '#c9c5f4', r })
  }
  L.forest = LP(trees, .6)

  // Primer plano: nieve facetada y pinos grandes que enmarcan
  let front = LP(lpLand(fg, { bottom: 960, seed: 10, step: 70, rows: 4, ease: 1.8, stops: [[0, '#3c3a86'], [.3, '#1b1c5c'], [1, '#070926']], light: .3, snowD: .1, snow: ['#d9d6fb', '#8984cf'] }))
  for (const [x, h] of [[-30, 470], [70, 360], [150, 250], [1480, 300], [1560, 430], [1650, 520]]) {
    const w = h * .48, yb = yAt(fg, x) + 30
    front += lpPine(x, yb, h, w, { t: 6, dark: '#05071f', lit: '#121747', snow: 6, sDark: '#5e59a6', sLit: '#d2cff9', r })
  }
  for (let i = 0; i < 40; i++) { const x = r() * 1600, y = yAt(fg, x) + 6 + r() * 60, z = .8 + r() * 1.6; front += `<path d="M${f1(x)} ${f1(y - z * 1.8)}L${f1(x + z * .7)} ${f1(y)}L${f1(x)} ${f1(y + z * 1.8)}L${f1(x - z * .7)} ${f1(y)}Z" fill="#fff" opacity="${(.25 + r() * .5).toFixed(2)}"/>` }
  L.front = LP(front, .7)
  return L
}

const RL = [800, 540], rHi = '#ffe2b4', rLo = '#150811'
const dome = (cx, cy, rx, ry, col, o = {}) => lpDome(cx, cy, rx, ry, col, { light: RL, lz: 320, hi: rHi, lo: rLo, ...o })
const ftri = (pts, col, k = 0) => tri(pts, tone(col, k, rHi, rLo))
// cuadrilátero partido en dos caras: la que mira a la luz, más clara
function slab(a, b, c, d, col, lit = 'left', amt = .12) {
  const m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2 = [(d[0] + c[0]) / 2, (d[1] + c[1]) / 2], L = lit === 'left'
  return ftri([a, m1, m2, d], col, L ? amt : -amt * 1.3) + ftri([m1, b, c, m2], col, L ? -amt * 1.3 : amt)
}
const sideOf = x => x < RL[0] ? 'right' : 'left'
function person(o) {
  const { x, y, s = 1, skin, hair, top, pants = '#241a2e', style, tilt = 0, knit = false, legs = false } = o
  const T = (dx, dy) => [x + dx * s, y + dy * s], lit = sideOf(x)
  let g = ''
  if (legs) {
    g += slab(T(-50, 228), T(50, 228), T(48, 332), T(-48, 332), pants, lit)
    g += slab(T(-48, 330), T(-2, 330), T(-8, 636), T(-46, 636), pants, lit) + slab(T(2, 330), T(48, 330), T(46, 636), T(8, 636), pants, lit)
    g += ftri([T(-54, 632), T(-4, 632), T(-2, 648), T(-58, 648)], '#14101c') + ftri([T(4, 632), T(54, 632), T(62, 648), T(4, 648)], '#14101c')
  }
  const torso = [[-78, 250], [-78, 124], [-73, 94], [-56, 72], [-24, 58], [24, 58], [56, 72], [73, 94], [78, 124], [78, 250]].map(p => T(...p))
  g += dome(x, y + 150 * s, 78 * s, 100 * s, top, { outline: torso, amt: .2 })
  if (knit) g += `<path d="${pd([T(-77, 108), T(77, 108), T(77, 128), T(-77, 128)])}" fill="#fff" opacity=".14"/><path d="M${pd([T(-70, 118), ...Array.from({ length: 10 }, (_, i) => T(-63 + i * 14, i % 2 ? 112 : 124))]).slice(1, -1)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${f1(2.4 * s)}" stroke-linejoin="round"/>`
  g += slab(T(-13, 22), T(13, 22), T(13, 62), T(-13, 62), skin, lit, .08) + ftri([T(-13, 44), T(13, 44), T(13, 62), T(0, 68), T(-13, 62)], skin, -.22)
  let h = ''
  if (style === 'long') h += dome(x, y + 50 * s, 48 * s, 70 * s, hair, { outline: [[-34, -12], [-46, 28], [-48, 70], [-41, 104], [-30, 118], [30, 118], [41, 104], [48, 70], [46, 28], [34, -12], [0, -36]].map(p => T(...p)), amt: .16 })
  h += dome(x, y, 29 * s, 35 * s, skin, { n: 10, amt: .22 })
  const cap = [[-31, -2], [-34, -22], [-26, -38], [-10, -48], [8, -48], [24, -40], [33, -24], [31, -2], [22, -16], [4, -22], [-14, -20]].map(p => T(...p))
  if (['long', 'short', 'bun', 'beard'].includes(style)) h += dome(x, y - 26 * s, 34 * s, 24 * s, hair, { outline: cap, amt: .2 })
  if (style === 'bun') h += dome(x + 6 * s, y - 50 * s, 15 * s, 14 * s, hair, { n: 7, amt: .22 })
  if (style === 'beard' || style === 'beanie') h += dome(x, y + 30 * s, 28 * s, 18 * s, hair, { outline: [[-28, 4], [-27, 24], [-18, 40], [0, 46], [18, 40], [27, 24], [28, 4], [14, 14], [0, 16], [-14, 14]].map(p => T(...p)), amt: .18 })
  if (style === 'beanie') h += dome(x, y - 28 * s, 33 * s, 24 * s, o.hat, { outline: [[-32, -8], [-30, -30], [-18, -46], [0, -51], [18, -46], [30, -30], [32, -8]].map(p => T(...p)), amt: .2 }) + slab(T(-34, -17), T(34, -17), T(34, 0), T(-34, 0), tone(o.hat, -.16), lit, .1)
  if (style === 'curly') for (const [dx, dy, rr] of [[-27, -8, 15], [-22, -28, 16], [-6, -40, 17], [13, -38, 16], [27, -24, 15], [31, -4, 13], [-33, 10, 12], [33, 12, 12]]) h += dome(x + dx * s, y + dy * s, rr * s, rr * s, hair, { n: 6, amt: .26 })
  g += tilt ? `<g transform="rotate(${tilt} ${f1(x)} ${f1(y + 40 * s)})">${h}</g>` : h
  return g
}
function backPerson(x, y, s, hair, top) {
  const T = (dx, dy) => [x + dx * s, y + dy * s]
  const torso = [[-86, 260], [-86, 120], [-80, 90], [-60, 66], [-22, 52], [22, 52], [60, 66], [80, 90], [86, 120], [86, 260]].map(p => T(...p))
  return dome(x, y + 150 * s, 86 * s, 110 * s, top, { outline: torso, amt: .15, jit: .02, lz: 260 }) + slab(T(-24, 30), T(24, 30), T(22, 60), T(-22, 60), tone(top, -.1), 'left', .06) + dome(x, y, 30 * s, 36 * s, hair, { n: 10, amt: .26, lz: 160 })
}
// brazo en dos tramos (con codo); bend > 0 lo dobla hacia la izquierda del recorrido
function arm(ax, ay, bx, by, bend, w, col) {
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len
  const E = [(ax + bx) / 2 + nx * bend * .55, (ay + by) / 2 + ny * bend * .55]
  const seg = (P, Q, wp, wq) => {
    const ux = Q[0] - P[0], uy = Q[1] - P[1], ul = Math.hypot(ux, uy) || 1, mx = -uy / ul, my = ux / ul
    const a = [P[0] + mx * wp / 2, P[1] + my * wp / 2], b = [Q[0] + mx * wq / 2, Q[1] + my * wq / 2], c = [Q[0] - mx * wq / 2, Q[1] - my * wq / 2], d = [P[0] - mx * wp / 2, P[1] - my * wp / 2]
    const lit = mx * (RL[0] - (P[0] + Q[0]) / 2) + my * (RL[1] - (P[1] + Q[1]) / 2) > 0
    return ftri([a, b, Q, P], col, lit ? .1 : -.16) + ftri([P, Q, c, d], col, lit ? -.16 : .1)
  }
  return dome(ax, ay, w * .5, w * .5, col, { n: 7, amt: .18 }) + seg([ax, ay], E, w, w * .92) + dome(E[0], E[1], w * .47, w * .47, col, { n: 6, amt: .16 }) + seg(E, [bx, by], w * .92, w * .8)
}
const hand = (x, y, rad, skin) => dome(x, y, rad, rad, skin, { n: 6, amt: .2 })
function held(kind, x, y, rot = 0, sc = 1) {
  const glass = (pts, op = .26) => `<path d="${pd(pts)}" fill="#fff" opacity="${op}"/>`, stem = (y0, y1, w) => `<path d="M0 ${y0}V${y1}M${-w} ${y1 + 2}H${w}" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>`
  let g = ''
  if (kind === 'wine') g = glass([[-15, -66], [-16, -52], [-12, -41], [0, -34], [12, -41], [16, -52], [15, -66]]) + tri([[-15.6, -52], [-12, -41], [0, -34], [0, -52]], '#7c1a2f') + tri([[0, -52], [0, -34], [12, -41], [15.6, -52]], '#a3263f') + stem(-34, 2, 12) + `<path d="M-9 -62L-10 -50L-6 -43" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" fill="none"/>`
  if (kind === 'cava') g = glass([[-9, -78], [-8, -22], [-4, -18], [4, -18], [8, -22], [9, -78]]) + tri([[-8.6, -60], [-8, -22], [-4, -18], [0, -18], [0, -60]], '#e6bf55') + tri([[0, -60], [0, -18], [4, -18], [8, -22], [8.6, -60]], '#f7d77a') + `<path d="M-2 -42l1.5 2-1.5 2-1.5-2zM3 -52l1.2 1.6-1.2 1.6-1.2-1.6z" fill="#fff"/>` + stem(-18, 4, 11)
  if (kind === 'beer') g = tri([[-11, -44], [0, -44], [0, 14], [-11, 14]], '#6a3512') + tri([[0, -44], [11, -44], [11, 14], [0, 14]], '#8b4a1c') + `<path d="M-11 -26H11V-6H-11Z" fill="#efe0c2"/><path d="M-6 -26H6V-6H-6Z" fill="#c9322f"/>` + tri([[-5, -44], [-5, -64], [0, -66], [0, -44]], '#6a3512') + tri([[0, -66], [5, -64], [5, -44], [0, -44]], '#8b4a1c') + `<path d="M-6 -70H6V-64H-6Z" fill="#e0b54a"/>`
  if (kind === 'mug') g = tri([[-17, -34], [0, -34], [0, 4], [-17, 4]], '#f6efe0') + tri([[0, -34], [17, -34], [17, 4], [0, 4]], '#dccfb7') + `<path d="M-17 -20H17V-13H-17Z" fill="#b3263a"/><path d="M17 -27L25 -24L27 -16L23 -9L17 -7" fill="none" stroke="#e8dcc6" stroke-width="5" stroke-linejoin="round"/><path class="steam" d="M-4 -42c-8-10 8-16 0-28s8-14 2-24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
  if (kind === 'phone') g = `<path d="M-17 -36H17L20 -33V33L17 36H-17L-20 33V-33Z" fill="#17141f"/><path d="M-17 -36H17L20 -33V0Z" fill="#fff" opacity=".08"/><path d="M-9 -30L-5 -27.5V-22.5L-9 -20L-13 -22.5V-27.5Z" fill="#2c2a3a"/><circle cx="-9" cy="-25" r="2" fill="#5b6bd6"/><circle class="flash" cx="2" cy="-25" r="3" fill="#fff6d8"/>`
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${sc})">${g}</g>`
}
function buildRoom() {
  const r = rng(77)
  let s = `<defs>
    <radialGradient id="r-warm" cx="800" cy="620" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffcf8f" stop-opacity=".5"/><stop offset=".4" stop-color="#ff9e5e" stop-opacity=".16"/><stop offset="1" stop-color="#ff9e5e" stop-opacity="0"/></radialGradient>
    <radialGradient id="r-vig" cx="50%" cy="46%" r="78%"><stop offset=".52" stop-color="#12050e" stop-opacity="0"/><stop offset="1" stop-color="#12050e" stop-opacity=".7"/></radialGradient>
    <radialGradient id="r-glow"><stop offset="0" stop-color="#ffc06a" stop-opacity=".55"/><stop offset="1" stop-color="#ffc06a" stop-opacity="0"/></radialGradient>
    <clipPath id="r-win"><rect x="186" y="146" width="268" height="308"/></clipPath>
  </defs>`
  const cols = ['#ffd58a', '#ff9a6b', '#fff1c4', '#ffb75c']
  const warmK = (x, y) => .12 * Math.max(0, 1 - Math.hypot(x - 800, (y - 560) * 1.3) / 950)
  // pared y suelo facetados
  const WALL = [[0, '#23122f'], [.55, '#4c2340'], [1, '#6a3243']], FLOOR = [[0, '#3d202b'], [1, '#1b0e17']]
  s += LP(lpGrid(0, 0, 1600, 800, 150, (x, y, rr) => tone(ramp(WALL, y / 800), warmK(x, y) + (rr() - .5) * .07, rHi, rLo), 78))
  s += LP(lpGrid(0, 800, 1600, 200, 120, (x, y, rr) => tone(ramp(FLOOR, (y - 800) / 200), warmK(x, y) * .6 + (rr() - .5) * .08, rHi, rLo), 79))
  s += `<path d="M0 796H1600V804H0Z" fill="#2a1420"/>`
  // alfombra facetada
  s += LP(lpDome(800, 905, 600, 78, '#6a2f3a', { n: 14, light: [800, 760], lz: 900, amt: .1, jit: .03, hi: rHi, lo: rLo, r }))
  s += `<path d="${pd(Array.from({ length: 14 }, (_, i) => [800 + Math.cos(i * Math.PI / 7) * 556, 905 + Math.sin(i * Math.PI / 7) * 66]))}" fill="none" stroke="#e9c48a" stroke-opacity=".35" stroke-width="3" stroke-dasharray="2 14"/>`
  // luces colgadas en zigzag
  let wire = '', bulbs = ''
  for (const [a, b] of [[-20, 540], [540, 1100], [1100, 1620]]) for (let i = 0; i <= 14; i++) {
    const tt = i / 14, x = a + (b - a) * tt, y = 60 + Math.sin(tt * Math.PI) * 50
    if (i < 14) { const t2 = (i + 1) / 14; wire += `M${f1(x)} ${f1(y)}L${f1(a + (b - a) * t2)} ${f1(60 + Math.sin(t2 * Math.PI) * 50)}` }
    if (i % 2) bulbs += `<g class="bulb" style="--t:${(1.8 + r() * 2.4).toFixed(2)}s;--d:${(-r() * 3).toFixed(2)}s"><circle cx="${f1(x)}" cy="${f1(y + 7)}" r="14" fill="${cols[i % 4]}" opacity=".28"/><path d="M${f1(x)} ${f1(y + 1)}L${f1(x + 4.6)} ${f1(y + 7)}L${f1(x)} ${f1(y + 14)}L${f1(x - 4.6)} ${f1(y + 7)}Z" fill="${cols[i % 4]}"/></g>`
  }
  s += `<path d="${wire}" fill="none" stroke="#14070f" stroke-width="2.4"/>${bulbs}`
  // ventana con la noche, las montañas y la nieve
  const RSKY = [[0, '#0a0d36'], [.62, '#3a2c7c'], [1, '#c06e84']]
  s += `<path d="M166 126H474V474H166Z" fill="#2a1420"/><g clip-path="url(#r-win)">` + LP(lpGrid(186, 146, 268, 308, 58, (x, y, rr) => tone(ramp(RSKY, (y - 146) / 308), (rr() - .5) * .07), 80), .6)
  for (let i = 0; i < 18; i++) s += `<circle cx="${f1(190 + r() * 260)}" cy="${f1(150 + r() * 160)}" r="${f1(.8 + r() * 1.2)}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(2)}"/>`
  s += `<circle cx="402" cy="196" r="34" fill="#fbefd2" opacity=".15"/>` + LP(lpDome(402, 196, 18, 18, '#f7eacd', { n: 9, light: [390, 184], lz: 20, amt: .25, hi: '#fffdf6', lo: '#b89a66', r }), .4)
  s += LP(lpLand([[186, 410], [236, 356], [270, 380], [330, 318], [380, 366], [414, 342], [454, 372]], { bottom: 454, tol: 1, step: 34, rows: 3, seed: 81, stops: [[0, '#6b5cb2'], [1, '#3a2f80']], light: .5, snowY: 346, snowJ: 16, snow: ['#f1edff', '#a39ade'] }), .6)
  s += LP(lpLand([[186, 432], [250, 418], [320, 411], [390, 415], [454, 428]], { bottom: 456, tol: 1, step: 40, rows: 1, seed: 82, stops: [[0, '#e2ddff'], [1, '#b9b2ee']], light: .2 }), .6)
  for (let i = 0; i < 22; i++) s += `<circle class="fall" style="--t:${(5 + r() * 5).toFixed(1)}s;--d:${(-r() * 9).toFixed(1)}s" cx="${f1(188 + r() * 264)}" cy="146" r="${f1(1.4 + r() * 2)}" fill="#fff" opacity=".85"/>`
  s += `</g><path d="M320 146V454M186 300H454" stroke="#2a1420" stroke-width="10"/><path d="M152 470H488L480 488H160Z" fill="#45212f"/><path d="M152 470H488V474H152Z" fill="#5c2d3d"/>`
  // estante con libros, altavoz y planta
  s += `<path d="M600 300H890V312H600Z" fill="#8a5a3c"/><path d="M600 300H890L886 304H604Z" fill="#a8744f"/>`
  for (const [x, y, w, c] of [[616, 252, 16, '#c9932f'], [634, 260, 14, '#2e6b62'], [650, 246, 18, '#b3263a']]) s += slab([x, y], [x + w, y], [x + w, 300], [x, 300], c, 'right', .1)
  s += slab([670, 268], [710, 268], [710, 300], [670, 300], '#2b2335', 'right', .1) + `<path d="${pd(Array.from({ length: 6 }, (_, i) => [690 + Math.cos(i * Math.PI / 3) * 9, 284 + Math.sin(i * Math.PI / 3) * 9]))}" fill="#4a405c"/>`
  s += slab([806, 262], [858, 262], [852, 300], [812, 300], '#e9dccb', 'left', .08)
  for (let i = 0; i < 9; i++) {
    const a = -2.6 + i * .32, l = 34 + r() * 24, bx = 832, by = 262, tx = bx + Math.cos(a) * l, ty = by + Math.sin(a) * l * .8, mx = (bx + tx) / 2, my = (by + ty) / 2, px = -Math.sin(a) * 7, py = Math.cos(a) * 7
    s += tri([[bx, by], [mx + px, my + py], [tx, ty]], '#3f7a5e') + tri([[bx, by], [tx, ty], [mx - px, my - py]], '#2a5546')
  }
  s += `<path d="M854 300L866 330L862 380M812 300L804 334L808 364" fill="none" stroke="#2d5a4a" stroke-width="4" stroke-linejoin="round"/>`
  // cartel de montaña, estilo cartel suizo
  s += `<path d="M1004 150H1156V350H1004Z" fill="#f2e7d4"/><path d="M1004 150H1156V350H1004Z" fill="none" stroke="#1d0e17" stroke-width="7"/><path d="${pd(Array.from({ length: 8 }, (_, i) => [1112 + Math.cos(i * Math.PI / 4) * 22, 212 + Math.sin(i * Math.PI / 4) * 22]))}" fill="#e2533f"/>`
  s += tri([[1012, 330], [1060, 250], [1068, 330]], '#3c3080') + tri([[1060, 250], [1084, 282], [1104, 256], [1148, 330], [1068, 330]], '#5b4da3') + `<path d="M1060 250L1072 270L1064 276L1058 266L1050 272Z" fill="#fff"/><path d="M1024 168H1064V173H1024Z" fill="#1d0e17" opacity=".6"/>`
  // árbol de Navidad facetado, con su luz
  const tx = 1468
  const tiers = [[250, 400, 150], [320, 500, 210], [400, 600, 270], [480, 700, 330], [560, 800, 390]]
  for (let i = tiers.length - 1; i >= 0; i--) {
    const [y0, y1, w] = tiers[i], up = (tiers.length - i) * .025, A = [tx, y0], Lp = [tx - w / 2, y1], Rp = [tx + w / 2, y1], M1 = [tx - w * .17, y1 + 18], M2 = [tx + w * .13, y1 + 24]
    s += tri([A, Lp, M1], tone('#3d7a5c', up)) + tri([A, M1, M2], tone('#28564a', up)) + tri([A, M2, Rp], tone('#163830', up))
  }
  for (let i = 0; i < 46; i++) { const ty = 280 + r() * 500, half = (ty - 250) / 550 * 190, x = tx + (r() * 2 - 1) * half * .85; s += `<g class="bulb" style="--t:${(1.6 + r() * 2.6).toFixed(2)}s;--d:${(-r() * 3).toFixed(2)}s"><circle cx="${f1(x)}" cy="${f1(ty)}" r="10" fill="${cols[i % 4]}" opacity=".3"/><path d="M${f1(x)} ${f1(ty - 4)}L${f1(x + 3.6)} ${f1(ty)}L${f1(x)} ${f1(ty + 4)}L${f1(x - 3.6)} ${f1(ty)}Z" fill="${cols[i % 4]}"/></g>` }
  s += `<circle cx="${tx}" cy="244" r="46" fill="url(#r-glow)"/>` + LP(lpDome(tx, 244, 11, 11, '#ffd58a', { n: 8, light: [tx - 6, 236], lz: 14, amt: .2, hi: '#fff7dc', lo: '#e08a3c', r }), .5)
  // regalos en 3/4
  const gift = (x, y, w, h, d, col, rib) => {
    const dx = d * .7, dy = -d * .4
    return ftri([[x, y], [x + w, y], [x + w + dx, y + dy], [x + dx, y + dy]], col, .16) + ftri([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]], col, -.22) + ftri([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col, 0)
      + `<path d="${pd([[x + w * .42, y], [x + w * .58, y], [x + w * .58, y + h], [x + w * .42, y + h]])}" fill="${rib}"/><path d="${pd([[x + w * .42, y], [x + w * .58, y], [x + w * .58 + dx, y + dy], [x + w * .42 + dx, y + dy]])}" fill="${tone(rib, .2)}"/>`
  }
  s += gift(1380, 760, 74, 56, 20, '#8c2236', '#e8c06a') + gift(1470, 776, 66, 40, 18, '#2c3a73', '#e8c06a')

  // personas
  const P1 = { x: 600, y: 486, skin: '#8d5a3b', hair: '#140d0a', top: '#e0a43a', pants: '#2b2a4a', style: 'curly', tilt: 6 }
  const P2 = { x: 1000, y: 482, skin: '#e3b28e', hair: '#5a3520', top: '#2e6b62', pants: '#2a2438', style: 'beanie', hat: '#b3263a', tilt: -7, knit: true }
  const P3 = { x: 410, y: 432, s: .92, skin: '#f1c7a5', hair: '#2b1a14', top: '#cfc6f0', pants: '#3a3360', style: 'long', tilt: -9 }
  const P4 = { x: 1290, y: 300, s: 1.04, skin: '#b07650', hair: '#1c120e', top: '#8f2436', pants: '#20203a', style: 'bun', tilt: 8, knit: true, legs: true }

  // sofá: respaldo y cojines
  const SOFA = '#2f625c'
  s += ftri([[400, 524], [428, 500], [1172, 500], [1200, 524]], '#4c8a80') + LP(lpLand([[400, 524], [1200, 524]], { bottom: 690, tol: 1, step: 120, rows: 2, ease: 1, light: 0, jit: .04, seed: 83, color: (x, y) => tone(SOFA, warmK(x, y), rHi, rLo), hi: rHi, lo: rLo }))
  const cushion = (x, y, w, h, col) => dome(x + w / 2, y + h / 2, w / 2, h / 2, col, { outline: [[x + 10, y], [x + w - 10, y], [x + w, y + 10], [x + w, y + h - 10], [x + w - 10, y + h], [x + 10, y + h], [x, y + h - 10], [x, y + 10]], amt: .16, lz: 420 })
  for (const x of [420, 672, 924]) s += cushion(x, 522, 256, 150, '#356c65')
  const pillow = (cx, cy, sz, rot, col) => { const c = Math.cos(rot), sn = Math.sin(rot), P = [[-1, -1], [0, -1.08], [1, -1], [1.08, 0], [1, 1], [0, 1.08], [-1, 1], [-1.08, 0]].map(([u, v]) => [cx + (u * c - v * sn) * sz / 2, cy + (u * sn + v * c) * sz / 2]); return dome(cx, cy, sz / 2, sz / 2, col, { outline: P, amt: .26 }) }
  s += pillow(600, 600, 80, -.21, '#e8c06a') + pillow(1009, 605, 78, .17, '#c9506a')
  // las dos personas del sofá
  s += person(P1) + person(P2)
  // asiento, brazos y patas
  s += ftri([[420, 660], [1180, 660], [1180, 688], [420, 688]], '#4c8a80') + LP(lpLand([[420, 688], [1180, 688]], { bottom: 790, tol: 1, step: 130, rows: 1, light: 0, jit: .04, seed: 84, color: () => '#1f4744', hi: rHi, lo: rLo }))
  s += `<path d="M673 666V786M926 666V786" stroke="#173532" stroke-width="3"/>`
  for (const ax of [352, 1156]) s += ftri([[ax, 604], [ax + 14, 584], [ax + 78, 584], [ax + 92, 604]], '#4c8a80') + slab([ax, 604], [ax + 92, 604], [ax + 92, 790], [ax, 790], '#2f625c', ax < 800 ? 'right' : 'left', .1)
  s += `<path d="M372 788H386V804H372Z M1214 788H1228V804H1214Z" fill="#1a0e14"/>`
  // rodillas de quienes están sentados
  const knees = (x, col) => [x - 29, x + 29].map(kx => slab([kx - 22, 700], [kx + 22, 700], [kx + 19, 790], [kx - 19, 790], col, sideOf(x), .1) + ftri([[kx - 21, 784], [kx + 21, 784], [kx + 25, 798], [kx - 25, 798]], '#14101c')
    + dome(kx, 683, 26, 34, col, { outline: [[kx - 22, 650], [kx + 22, 650], [kx + 27, 664], [kx + 27, 704], [kx + 21, 714], [kx - 21, 714], [kx - 27, 704], [kx - 27, 664]], amt: .18, light: [x < 800 ? kx + 80 : kx - 80, 600] })).join('')
  s += knees(600, P1.pants) + knees(1000, P2.pants)
  // amiga sentada en el brazo del sofá, haciéndose una foto con el grupo
  s += arm(462, 512, 546, 574, -14, 25, P3.top)
  s += person(P3)
  s += slab([362, 628], [458, 628], [458, 672], [362, 672], P3.pants, 'right') + slab([362, 660], [406, 660], [404, 778], [364, 778], P3.pants, 'right') + slab([414, 660], [458, 660], [456, 778], [416, 778], P3.pants, 'right')
  s += ftri([[356, 770], [408, 770], [408, 784], [350, 784]], '#14101c') + ftri([[410, 770], [462, 770], [462, 784], [404, 784]], '#14101c')
  s += arm(358, 512, 296, 350, 26, 25, P3.top) + held('phone', 292, 336, -14) + hand(296, 352, 13, P3.skin)
  s += hand(550, 576, 12, P3.skin)
  // amigo de pie, riendo, con un vino caliente
  s += person(P4) + arm(1236, 392, 1250, 520, 38, 27, P4.top) + held('mug', 1252, 524, 0) + hand(1240, 516, 13, P4.skin)
  // mesa baja de madera
  const top = densify([[566, 746], [1034, 746]], 96).map((p, i, a) => i && i < a.length - 1 ? [p[0] + (r() - .5) * 40, p[1]] : p), bot = densify([[516, 812], [1084, 812]], 110).map((p, i, a) => i && i < a.length - 1 ? [p[0] + (r() - .5) * 40, p[1]] : p)
  s += LP(strip(top, bot).map(t => tri(t, tone('#dcab76', (r() - .5) * .1, rHi, rLo))).join(''))
  s += slab([516, 812], [1084, 812], [1084, 828], [516, 828], '#8a5a3c', 'left', .08) + slab([540, 828], [556, 828], [556, 902], [540, 902], '#6e4530', 'right') + slab([1044, 828], [1060, 828], [1060, 902], [1044, 902], '#6e4530', 'left')
  // picoteo: pizza en su caja, nachos con guacamole y mandarinas
  s += ftri([[722, 676], [878, 676], [896, 754], [704, 754]], '#d9b07a', .06) + ftri([[722, 676], [878, 676], [879, 683], [721, 683]], '#a77a4a')
  s += `<path d="M760 700H840M772 713H828" stroke="#b98b55" stroke-width="3" stroke-linecap="round" opacity=".6"/>`
  s += ftri([[704, 754], [896, 754], [914, 800], [686, 800]], '#c99a62') + slab([686, 800], [914, 800], [914, 807], [686, 807], '#9c7146', 'left', .06)
  const ell = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] })
  const PC = [800, 778], miss0 = .35, miss1 = 1.2   // porción que ya se han comido
  const crust = ell(PC[0], PC[1], 86, 20, miss1, miss0 + Math.PI * 2, 16), cheese = ell(PC[0], PC[1], 75, 16, miss1 + .05, miss0 + Math.PI * 2 - .05, 16)
  s += tri([PC, ...crust], '#d48b3a') + tri([PC, ...crust.slice(0, 8)], '#e29f4a')
  for (let i = 0; i < cheese.length - 1; i++) s += tri([[PC[0] + 4, PC[1] - 1], cheese[i], cheese[i + 1]], tone('#f4c04a', (i % 2 ? .06 : -.04) + (r() - .5) * .05, rHi, rLo))
  for (const a of [miss1, 2.6, 3.7, 4.8, 5.9]) s += `<path d="M${PC[0] + 4} ${PC[1] - 1}L${f1(PC[0] + Math.cos(a) * 75)} ${f1(PC[1] + Math.sin(a) * 16)}" stroke="#d9952f" stroke-width="1.6"/>`
  for (const [a, rr] of [[1.7, .55], [2.4, .8], [3.1, .45], [3.6, .78], [4.3, .55], [5.0, .8], [5.6, .5], [6.1, .75], [2.9, .2]]) { const px = PC[0] + Math.cos(a) * 75 * rr, py = PC[1] + Math.sin(a) * 16 * rr; s += `<path d="M${f1(px - 8)} ${f1(py)}L${f1(px - 4)} ${f1(py - 3.4)}L${f1(px + 4)} ${f1(py - 3.4)}L${f1(px + 8)} ${f1(py)}L${f1(px + 4)} ${f1(py + 3.4)}L${f1(px - 4)} ${f1(py + 3.4)}Z" fill="#b8352a"/><path d="M${f1(px - 4)} ${f1(py - 3.4)}L${f1(px + 4)} ${f1(py - 3.4)}L${f1(px + 8)} ${f1(py)}Z" fill="#d4513f"/>` }
  for (const [a, rr] of [[2.1, .5], [4.6, .4], [5.4, .3]]) { const px = PC[0] + Math.cos(a) * 75 * rr, py = PC[1] + Math.sin(a) * 16 * rr; s += `<path d="M${f1(px)} ${f1(py - 3)}L${f1(px + 5)} ${f1(py + 1)}L${f1(px - 2)} ${f1(py + 2)}Z" fill="#3f8a3c"/>` }
  // nachos con guacamole
  s += ftri([[598, 762], [702, 762], [694, 770], [606, 770]], '#6e2a20')
  for (let i = 0; i < 11; i++) { const cx = 610 + i * 8 + (r() - .5) * 6, cy = 752 + r() * 10, a = r() * 6.28, z = 11 + r() * 6; const P = [0, 1, 2].map(k => [cx + Math.cos(a + k * 2.094) * z, cy + Math.sin(a + k * 2.094) * z * .8]); s += tri(P, ['#f4c35a', '#e6a238', '#f7d47a'][i % 3]) }
  s += dome(651, 754, 18, 10, '#86b04a', { n: 7, amt: .24 })
  s += ftri([[596, 766], [704, 766], [700, 772], [600, 772]], '#e07a5f') + slab([600, 772], [700, 772], [688, 800], [612, 800], '#c8553d', 'right', .1)
  // mandarinas
  s += LP(lpDome(960, 784, 50, 15, '#efe6dc', { n: 12, light: [930, 760], lz: 160, amt: .1, hi: '#ffffff', lo: rLo, r }), .5)
  for (const [mx, my] of [[940, 770], [962, 764], [982, 772], [952, 778], [974, 780]]) s += dome(mx, my, 11, 10, '#f08a2a', { n: 7, amt: .3, light: [800, 600] })
  s += tri([[962, 754], [974, 748], [970, 756]], '#3f7a5e') + tri([[962, 754], [970, 756], [966, 760]], '#2a5546')
  // en primer plano, dos amigos de espaldas
  s += backPerson(560, 790, 1.6, '#1a1210', '#3a2747') + backPerson(1040, 796, 1.64, '#7a4626', '#28324f')
  // el brindis: cuatro copas que se encuentran sobre la mesa
  const cheers = [
    { from: [658, 568], to: [768, 580], bend: -24, w: 27, col: P1.top, skin: P1.skin, kind: 'wine', rot: 14, sc: 1.35 },
    { from: [942, 566], to: [832, 578], bend: 24, w: 27, col: P2.top, skin: P2.skin, kind: 'beer', rot: -16, sc: 1.3 },
    { from: [636, 900], to: [782, 612], bend: 40, w: 40, col: '#3a2747', skin: '#d29c74', kind: 'cava', rot: 10, sc: 1.5 },
    { from: [966, 906], to: [822, 616], bend: -40, w: 40, col: '#28324f', skin: '#f0c6a2', kind: 'wine', rot: -10, sc: 1.5 },
  ]
  for (const c of cheers) s += arm(c.from[0], c.from[1], c.to[0], c.to[1], c.bend, c.w, c.col)
  for (const c of cheers) s += held(c.kind, c.to[0], c.to[1] + 4, c.rot, c.sc || 1) + hand(c.to[0], c.to[1], c.w * .5, c.skin)
  let spark = ''
  for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8, r1 = 30, r2 = 48 + (i % 2) * 14; spark += `<path d="M${f1(800 + Math.cos(a) * r1)} ${f1(486 + Math.sin(a) * r1)}L${f1(800 + Math.cos(a) * r2)} ${f1(486 + Math.sin(a) * r2)}"/>` }
  s += `<g class="spark" stroke="#ffe7b0" stroke-width="3.4" stroke-linecap="round">${spark}</g>`
  // luz cálida y viñeta
  s += `<rect width="1600" height="1000" fill="url(#r-warm)" style="mix-blend-mode:screen"/><rect width="1600" height="1000" fill="url(#r-vig)"/>`
  return LP(s, .8)
}

function chaletDetails($) {
  const r = rng(31)
  // madera facetada: hastial y paredes (dejando el hueco de la ventana)
  const WOOD = [[0, '#3b2c6a'], [1, '#150f31']]
  const wood = (x, y) => tone(ramp(WOOD, (y - 92) / 708), (r() - .5) * .12)
  let body = lpLand([[150, 312], [500, 92], [850, 312]], { bottom: 312, tol: 1, step: 92, rows: 3, ease: 1, light: 0, jit: 0, color: wood, seed: 32 })
  for (const [x0, y0, x1, y1] of [[150, 300, 850, 330], [150, 330, 410, 530], [590, 330, 850, 530], [150, 530, 850, 800]]) body += lpLand([[x0, y0], [x1, y0]], { bottom: y1, tol: 1, step: 88, rows: Math.max(1, Math.round((y1 - y0) / 88)), ease: 1, light: 0, jit: 0, color: wood, seed: x0 + y0 })
  $('#ch-body').innerHTML = LP(body)
  // ventana redonda del desván, octogonal
  const oct = (cx, cy, rr) => Array.from({ length: 8 }, (_, i) => [cx + Math.cos(i * Math.PI / 4 + Math.PI / 8) * rr, cy + Math.sin(i * Math.PI / 4 + Math.PI / 8) * rr])
  $('#ch-round').innerHTML = `<path d="${pd(oct(500, 208, 36))}" fill="#3b2c66"/><g class="tw" style="--t:6s">${LP(lpDome(500, 208, 29, 29, '#ffd58e', { outline: oct(500, 208, 29), light: [480, 180], lz: 30, amt: .22, jit: .02, hi: '#fff3d0', lo: '#e07f3c', r }), .5)}</g><path d="M500 179V237M471 208H529" stroke="#3b2c66" stroke-width="6"/>`
  // farolillos bajo el alero
  let lights = '', wire = ''
  const sides = [[[44, 370], [500, 72]], [[500, 72], [958, 370]]], cols = ['#ffd58a', '#ff9a6b', '#fff1c4', '#ffb75c']
  let k = 0
  for (const [[ax, ay], [bx, by]] of sides) {
    const n = 16
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t + 10
      if (i < n) { const t2 = (i + 1) / n, x2 = ax + (bx - ax) * t2, y2 = ay + (by - ay) * t2 + 10; wire += `M${f1(x)} ${f1(y)}L${f1((x + x2) / 2)} ${f1((y + y2) / 2 + 8)}L${f1(x2)} ${f1(y2)}` }
      const col = cols[k++ % cols.length], d = (-r() * 3).toFixed(2), tt = (1.8 + r() * 2.4).toFixed(2)
      lights += `<g class="bulb" style="--t:${tt}s;--d:${d}s"><circle cx="${f1(x)}" cy="${f1(y + 5)}" r="10" fill="${col}" opacity=".3"/><path d="M${f1(x)} ${f1(y)}L${f1(x + 3.4)} ${f1(y + 5)}L${f1(x)} ${f1(y + 10)}L${f1(x - 3.4)} ${f1(y + 5)}Z" fill="${col}"/></g>`
    }
  }
  $('#ch-lights').innerHTML = `<path d="${wire}" fill="none" stroke="#0b0820" stroke-width="2" stroke-linejoin="round"/>` + lights
  // carámbanos, con dos caras
  let ic = ''
  for (const [[ax, ay], [bx, by]] of [[[46, 370], [496, 74]], [[504, 74], [956, 370]]]) for (let t = .04; t < 1; t += .045) { const x = ax + (bx - ax) * t, y = ay + (by - ay) * t - 1, l = 6 + r() * 16; ic += `<path d="M${f1(x - 2.6)} ${f1(y)}L${f1(x)} ${f1(y)}L${f1(x)} ${f1(y + l)}Z" fill="#b9b3f0"/><path d="M${f1(x)} ${f1(y)}L${f1(x + 2.6)} ${f1(y)}L${f1(x)} ${f1(y + l)}Z" fill="#eeebff"/>` }
  $('#ch-icicles').innerHTML = ic
  // ventanas laterales
  let side = ''
  for (const x of [205, 675]) {
    let panes = ''
    for (const [px, py] of [[x, 355], [x + 60, 355], [x, 425], [x + 60, 425]]) panes += tri([[px, py], [px + 60, py], [px + 60, py + 70]], '#ffe2a2') + tri([[px, py], [px + 60, py + 70], [px, py + 70]], '#f7b062')
    side += `<ellipse cx="${x + 60}" cy="425" rx="130" ry="120" fill="url(#ch-glow)"/><g class="tw" style="--t:7s;--d:-${x % 5}s">${LP(panes, .6)}</g>`
    side += `<path d="M${x} 355H${x + 120}V495H${x}Z M${x + 60} 355V495 M${x} 425H${x + 120}" fill="none" stroke="#3e2e69" stroke-width="8"/>`
    side += `<path d="M${x - 34} 355H${x - 20}V495H${x - 34}Z M${x + 126} 355H${x + 140}V495H${x + 126}Z" fill="#8c2638"/><path d="M${x - 20} 355H${x - 6}V495H${x - 20}Z M${x + 140} 355H${x + 154}V495H${x + 140}Z" fill="#6c1a2b"/>`
    side += LP(lpBand([[x - 10, 503], [x + 2, 492], [x + 60, 488], [x + 118, 492], [x + 130, 503]], [[x - 10, 503], [x + 130, 503]], { step: 26, lump: 3, seed: x, col: ['#f2efff', '#c3bcf1'] }), .6)
  }
  $('#ch-side').innerHTML = side
  // nieve: repisa, balcón y tejado (el faldón derecho, el que mira a la luna, más claro)
  $('#ch-sill').innerHTML = LP(lpBand([[372, 547], [402, 534], [480, 531], [562, 531], [604, 532], [628, 547]], [[372, 547], [628, 547]], { step: 30, lump: 4, seed: 33, col: ['#f4f1ff', '#c5bff2'] }), .6)
  $('#ch-bal').innerHTML = LP(lpBand([[134, 631], [200, 621], [500, 617], [800, 620], [866, 631]], [[134, 631], [866, 631]], { step: 44, lump: 5, seed: 34, col: ['#f1eeff', '#beb8ef'] }), .6)
  $('#ch-roof').innerHTML = LP(lpBand([[14, 354], [500, 34]], [[42, 370], [500, 72]], { step: 46, lump: 7, seed: 36, col: ['#dcd7fb', '#b1a9ea'], jit: .05 }) + lpBand([[500, 34], [986, 354]], [[500, 72], [958, 370]], { step: 46, lump: 7, seed: 37, col: ['#fbfaff', '#dcd7fb'], jit: .04 }))
  // barandilla con corazones tallados (guiño a Latido)
  let rail = ''
  for (let x = 156; x < 846; x += 26) {
    rail += `<path d="M${x} 644H${x + 7}V702H${x}Z" fill="#3a2b66"/><path d="M${x + 7} 644H${x + 14}V702H${x + 7}Z" fill="#241a4a"/>`
    if (((x - 156) / 26) % 2 === 0) rail += `<path transform="translate(${x + 7} 670) scale(.42)" d="M0 9L-12-3L-12-7L-8-11L-4-11L0-7L4-11L8-11L12-7L12-3Z" fill="#120b2a"/>`
  }
  $('#ch-rail').innerHTML = rail
  // jardinera con ramas
  let box = ''
  for (let i = 0; i < 9; i++) { const x = 404 + i * 24 + r() * 6, y = 530 - r() * 10; box += `<path d="M${f1(x)} 560L${f1(x + 9)} ${f1(y)}L${f1(x + 9)} 560Z" fill="#2a5352"/><path d="M${f1(x + 9)} 560L${f1(x + 9)} ${f1(y)}L${f1(x + 18)} 560Z" fill="#183635"/>` }
  for (let i = 0; i < 10; i++) { const x = 405 + r() * 190, y = 548 + r() * 10; box += `<path d="M${f1(x)} ${f1(y - 3.2)}L${f1(x + 3)} ${f1(y)}L${f1(x)} ${f1(y + 3.2)}L${f1(x - 3)} ${f1(y)}Z" fill="#d23b3b"/>` }
  $('#ch-box').innerHTML = box
  // suelo nevado
  const gr = Array.from({ length: 31 }, (_, i) => { const t = i / 30, u = 1 - t; return [u * u * u * -260 + 3 * u * u * t * 160 + 3 * u * t * t * 840 + t * t * t * 1260, u * u * u * 772 + 3 * u * u * t * 742 + 3 * u * t * t * 742 + t * t * t * 772] })
  const GROUND = [[0, '#cbc6f6'], [.3, '#6c66b7'], [1, '#181548']]
  $('#ch-ground').innerHTML = LP(lpLand(gr, { bottom: 1500, tol: 3, step: 110, rows: 6, ease: 1.8, seed: 35, light: .14, jit: .05, color: (x, y) => ramp(GROUND, (y - 745) / 355) }))
  // pinos detrás y delante
  let back = '', front = ''
  for (const [x, h] of [[40, 520], [120, 380], [880, 420], [965, 560]]) back += lpPine(x, 790, h, h * .46, { t: 6, dark: '#12143f', lit: '#363b86', snow: 6, sDark: '#8d87cf', sLit: '#e4e1fc', r })
  for (const [x, h] of [[-40, 640], [1040, 700]]) front += lpPine(x, 860, h, h * .44, { t: 7, dark: '#04061c', lit: '#10143f', snow: 7, sDark: '#5d58a4', sLit: '#d0cdf8', r })
  $('#ch-back').innerHTML = LP(back)
  $('#ch-front').innerHTML = LP(front)
  // cordillera del fondo
  const a = ridge({ seed: 41, base: 330, rough: 10, to: 1680, peaks: [{ x: 300, a: 120, w: 300 }, { x: 1250, a: 160, w: 320, s: 1.6 }] })
  const b = ridge({ seed: 43, base: 400, rough: 9, to: 1680, peaks: [{ x: 700, a: 70, w: 300 }] })
  $('#p-ridge').innerHTML = LP(lpLand(a, { bottom: 520, seed: 42, step: 70, rows: 3, stops: [[0, '#5a4da2'], [1, '#272163']], light: .34, snowY: 236, snow: ['#d9d3fa', '#7d72c0'] }) + lpLand(b, { bottom: 520, seed: 44, step: 84, rows: 3, stops: [[0, '#1e1a57'], [1, '#131040']], light: .22 }))
  // escena final en «compartir»
  const s1 = ridge({ seed: 51, base: 250, rough: 10, to: 1680, peaks: [{ x: 420, a: 150, w: 320, s: 1.6 }, { x: 1200, a: 110, w: 300 }] })
  const s2 = ridge({ seed: 53, base: 330, rough: 9, to: 1680, peaks: [{ x: 900, a: 60, w: 400 }] })
  const s3 = ridge({ seed: 55, base: 380, rough: 6, to: 1680 })
  let sh = `<defs><radialGradient id="g-wglow2"><stop offset="0" stop-color="#ffc06a" stop-opacity=".6"/><stop offset="1" stop-color="#ffc06a" stop-opacity="0"/></radialGradient></defs>`
  sh += LP(lpLand(s1, { bottom: 440, seed: 52, step: 70, rows: 3, stops: [[0, '#a596e0'], [1, '#4e3f99']], light: .36, snowY: 165, snow: ['#f7f3ff', '#a99ee0'] }) + lpLand(s2, { bottom: 440, seed: 54, step: 80, rows: 3, stops: [[0, '#2b236c'], [1, '#1a1450']], light: .24 }))
  const rr = rng(57)
  let fill = ''
  for (let x = 100; x < 1600; x += 26 + rr() * 40) { if (x > 600 && x < 1000) continue; const h = 30 + rr() * 60; fill += lpPine(x, yAt(s3, x) + 14, h, h * .46, { t: 3, dark: '#0a0b30', lit: '#1d2163', snow: 1, sDark: '#5f5aa6', sLit: '#c4c0f2', r: rr }) }
  for (const x of [668, 748, 828, 908]) { const y = yAt(s3, x) + 4; fill += `<circle cx="${x + 12}" cy="${f1(y - 10)}" r="24" fill="url(#g-wglow2)"/>` + lpHouse(x, y, 30, 22, 15, { r: rr, dep: 20, cols: 1, chimney: false, wall: '#16133f', side: '#272166' }) }
  sh += LP(fill, .6) + LP(lpLand(s3, { bottom: 440, seed: 56, step: 90, rows: 2, stops: [[0, '#14124a'], [1, '#0a0b30']], light: .2 }))
  $('#share-ridge').innerHTML = sh
}

// Cielo facetado, a la medida de la pantalla
const SKY = [[0, '#03051a'], [.2, '#080b33'], [.36, '#15164f'], [.47, '#2f2672'], [.56, '#5f3f8c'], [.63, '#a55a8a'], [.69, '#e48b7c'], [.74, '#f6b07c'], [.8, '#f9c88d'], [1, '#f2a274']]
let skySize = ''
function paintSky() {
  const el = $('#sky'), w = el.clientWidth, h = el.clientHeight
  if (!w || !h) return
  const key = `${w}x${Math.round(h / 80)}`
  if (key === skySize) return
  skySize = key
  const cell = w < 760 ? 62 : 92
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${LP(lpGrid(0, 0, w, h, cell, (x, y, rr) => tone(ramp(SKY, y / h), (rr() - .5) * (.03 + .05 * y / h)), 13))}</svg>`
}


return { paintSky, clamp, lerp, range, easeInOut, esc, rng, f1, LP, lpGrid, tone, ramp, buildScene, moonSvg, buildRoom, chaletDetails }
}
