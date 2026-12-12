// Genera src/pages/navidad/mapa-relieve.js: el relieve low poly del mapa navideño de /navidad.
// Uso: node scripts/generar-mapa-navideno.mjs
// Crea una malla de triángulos sobre una Suiza aproximada (Jura, Meseta, Alpes y valles), la ilumina con la luna
// desde el noroeste, colorea cada faceta (nieve, campos nevados, bosque, roca y lagos) y la reparte por cantones.
// También coloca las luces de los pueblos. Todo es determinista: el mismo código da siempre el mismo mapa.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { CHRISTMAS_CANTONS } from '../src/lib/navidad.js'
import { RUTAS, LAGOS, CENTROS } from '../src/lib/navidad-mapa.js'

const VIEW = { x: -4, y: -6, w: 360, h: 238 }
const STEP = 9 // tamaño de las facetas, en unidades del viewBox

/* ---------- utilidades ---------- */
function random(seed) {
  return () => {
    seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6d2b79f5 | 0
    return (seed >>> 0) / 4294967296
  }
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const r1 = v => Math.round(v * 10) / 10

function hash(x, y, s) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0
  h = Math.imul(h ^ h >>> 13, 1274126177)
  return ((h ^ h >>> 16) >>> 0) / 4294967296
}
function noise(x, y, s) {
  const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy
  const fx = u * u * (3 - 2 * u), fy = v * v * (3 - 2 * v)
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}
function fbm(x, y, s) {
  let v = 0, amp = .5, f = 1
  for (let i = 0; i < 3; i++) { v += amp * noise(x * f, y * f, s + i * 17); amp *= .5; f *= 2.03 }
  return v / .875
}
function ridged(x, y, s) {
  let v = 0, amp = .55, f = 1
  for (let i = 0; i < 3; i++) { v += amp * (1 - Math.abs(noise(x * f, y * f, s + i * 31) * 2 - 1)); amp *= .5; f *= 2.1 }
  return v / .9625
}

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
function segDist(x, y, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy
  const t = l ? clamp(((x - ax) * dx + (y - ay) * dy) / l) : 0
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}
function edgeDist(polys, x, y) {
  let best = Infinity
  for (const ring of polys) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) best = Math.min(best, segDist(x, y, ...ring[j], ...ring[i]))
  return best
}
function lineDist(points, x, y) {
  let best = Infinity
  for (let i = 1; i < points.length; i++) best = Math.min(best, segDist(x, y, ...points[i - 1], ...points[i]))
  return best
}
function boxOf(polys) {
  const pts = polys.flat()
  return { l: Math.min(...pts.map(p => p[0])), r: Math.max(...pts.map(p => p[0])), t: Math.min(...pts.map(p => p[1])), b: Math.max(...pts.map(p => p[1])) }
}
function area(polys) {
  return polys.reduce((sum, ring) => sum + Math.abs(ring.reduce((a, p, i) => { const q = ring[(i + 1) % ring.length]; return a + p[0] * q[1] - q[0] * p[1] }, 0)) / 2, 0)
}
function lerpTable(table, x) {
  for (let i = 1; i < table.length; i++) {
    if (x <= table[i][0]) { const [x0, y0] = table[i - 1], [x1, y1] = table[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0) }
  }
  return table[table.length - 1][1]
}

/* ---------- relieve: una Suiza aproximada ---------- */
const FRONT = [[-20, 178], [30, 170], [60, 158], [90, 142], [125, 125], [165, 103], [215, 90], [245, 84], [270, 72], [300, 70], [380, 70]] // borde norte de los Alpes
const JURA = [[18, 152], [45, 120], [70, 95], [95, 72], [125, 55], [155, 45], [190, 34]]
const VALLEYS = [
  [[62, 196], [95, 190], [125, 184], [150, 176], [172, 166]], // Ródano
  [[300, 152], [291, 124], [287, 98], [292, 72]], // Rin
  [[226, 146], [223, 172], [218, 198]], // Ticino
  [[296, 172], [318, 158], [338, 146]], // Engadina
  [[204, 96], [207, 124], [211, 140]], // Reuss
  [[120, 128], [140, 140], [150, 150]], // Aar
]
const valleyAt = (x, y) => Math.max(...VALLEYS.map(v => Math.exp(-((lineDist(v, x, y) / 5.5) ** 2))))
function height(x, y) {
  let alps = smooth(0, 38, y - lerpTable(FRONT, x)) * smooth(26, 58, x)
  alps *= 1 - .6 * smooth(204, 232, y) * smooth(183, 198, x) * (1 - smooth(246, 262, x)) // Ticino baja hacia Lugano
  const jura = Math.exp(-((lineDist(JURA, x, y) / 11) ** 2))
  const peaks = Math.pow(ridged(x / 14, y / 14, 11), 1.6)
  return .07 + .12 * fbm(x / 26, y / 26, 3) + jura * (.2 + .2 * fbm(x / 9, y / 9, 7)) + alps * (.3 + .85 * peaks) * (1 - .7 * valleyAt(x, y))
}

/* Paletas: de la sombra a la cara que mira a la luna (arriba a la izquierda) */
const PALETTES = {
  snow: ['#5d7590', '#f8f5ee'],
  field: ['#8fa39d', '#e4e8de'],
  forest: ['#5f7c72', '#c3d1c8'],
  rock: ['#34465a', '#8796a3'],
  lake: ['#0c2b3a', '#3c7d92'],
}
const LEVELS = 8
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')
const SHADES = Object.fromEntries(Object.entries(PALETTES).map(([k, [a, b]]) => [k, Array.from({ length: LEVELS }, (_, i) => mix(a, b, i / (LEVELS - 1)))]))
const LIGHT = (() => { const v = [-.55, -.65, .9], l = Math.hypot(...v); return v.map(c => c / l) })()

function model() {
  const r = random(20261224)
  // Malla de triángulos casi equiláteros, con un poco de desorden
  const rowH = STEP * .866, rows = []
  for (let y = VIEW.y - 8, row = 0; y <= VIEW.y + VIEW.h + 10; y += rowH, row++) {
    const off = row % 2 ? STEP / 2 : 0, line = []
    for (let x = VIEW.x - 10 + off; x <= VIEW.x + VIEW.w + 12; x += STEP) {
      const px = Math.round(x + (r() - .5) * STEP * .62), py = Math.round(y + (r() - .5) * STEP * .55)
      line.push([px, py, height(px, py)])
    }
    rows.push(line)
  }
  const tris = []
  const add = (a, b, c) => {
    if (!a || !b || !c) return
    const Z = 46
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = (b[2] - a[2]) * Z, vx = c[0] - a[0], vy = c[1] - a[1], vz = (c[2] - a[2]) * Z
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz }
    const nl = Math.hypot(nx, ny, nz)
    const lambert = clamp((nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / nl)
    const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, h = (a[2] + b[2] + c[2]) / 3
    const rad = Math.max(...[a, b, c].map(p => Math.hypot(p[0] - cx, p[1] - cy))) + .4
    tris.push({ p: [a, b, c], cx, cy, h, rad, lambert, slope: 1 - nz / nl, box: { l: Math.min(a[0], b[0], c[0]), r: Math.max(a[0], b[0], c[0]), t: Math.min(a[1], b[1], c[1]), b: Math.max(a[1], b[1], c[1]) } })
  }
  for (let i = 0; i < rows.length - 1; i++) {
    const A = rows[i], B = rows[i + 1]
    for (let j = 0; j < A.length; j++) {
      if (i % 2 === 0) { add(A[j], A[j + 1], B[j]); add(B[j], A[j + 1], B[j + 1]) }
      else { add(B[j], A[j], B[j + 1]); add(A[j], A[j + 1], B[j + 1]) }
    }
  }
  // Color de cada faceta
  for (const t of tris) {
    const snowLine = .62 + (fbm(t.cx / 12, t.cy / 12, 21) - .5) * .2
    const jura = Math.exp(-((lineDist(JURA, t.cx, t.cy) / 11) ** 2))
    const alpine = smooth(0, 38, t.cy - lerpTable(FRONT, t.cx)) * smooth(26, 58, t.cx)
    const woods = fbm(t.cx / 9, t.cy / 9, 5)
    let kind = 'field'
    if (t.h > snowLine) kind = t.slope > .5 && t.h < .8 && hash(Math.round(t.cx), Math.round(t.cy), 5) > .5 ? 'rock' : 'snow'
    else if (alpine > .5) kind = woods > .42 ? 'forest' : 'field'
    else if (t.h > .1 && woods > .54 - jura * .26) kind = 'forest'
    let level = Math.round(clamp((t.lambert - .2) / .8) * (LEVELS - 1))
    const jitter = hash(Math.round(t.cx * 7), Math.round(t.cy * 7), 9)
    if (jitter > .86) level++; else if (jitter < .1) level--
    t.kind = kind; t.level = clamp(level, 0, LEVELS - 1)
    const lakeLevel = Math.round(clamp(.32 + (hash(Math.round(t.cx * 3), Math.round(t.cy * 3), 4) - .5) * .5 + (t.lambert - .7) * 2) * (LEVELS - 1))
    t.lake = SHADES.lake[lakeLevel]
  }
  const lakes = rings(LAGOS), lakeBox = boxOf(lakes)
  const overlaps = (a, b, m = 0) => a.l <= b.r + m && a.r >= b.l - m && a.t <= b.b + m && a.b >= b.t - m
  const cantons = CHRISTMAS_CANTONS.map(c => {
    const polys = rings(RUTAS[c.code]), box = boxOf(polys)
    const own = [], land = []
    for (const t of tris) {
      if (!overlaps(t.box, box)) continue
      const isIn = inside(polys, t.cx, t.cy)
      if (isIn || edgeDist(polys, t.cx, t.cy) < t.rad) land.push(t)
      if (isIn) own.push(t)
    }
    return { ...c, polys, box, land, own, area: area(polys), center: [(box.l + box.r) / 2, (box.t + box.b) / 2] }
  })
  // Luces: la capital y unos cuantos pueblos en valles y en la Meseta, nunca sobre un lago
  const lr = random(1225), lights = []
  for (const c of cantons) {
    const [x, y] = CENTROS[c.code]
    lights.push({ code: c.code, x, y, cap: true })
    const want = clamp(Math.round(c.area / 300), 1, 7), placed = [[x, y]]
    const spots = c.own.filter(t => t.h < .44 && !inside(lakes, t.cx, t.cy) && edgeDist(c.polys, t.cx, t.cy) > 2.2)
    for (let tries = 0; tries < 140 && placed.length <= want && spots.length; tries++) {
      const t = spots[Math.floor(lr() * spots.length)]
      const px = t.cx + (lr() - .5) * 3, py = t.cy + (lr() - .5) * 3
      if (placed.every(([qx, qy]) => Math.hypot(px - qx, py - qy) > 9) && inside(c.polys, px, py)) { placed.push([px, py]); lights.push({ code: c.code, x: px, y: py, cap: false }) }
    }
  }
  // Decoración: ciudades en las capitales grandes, una casita en cada pueblo y pinos nevados en los bosques
  const CITY = { ZH: 7, GE: 5, BS: 5, BE: 4, VD: 4, LU: 3, SG: 3, TI: 3, ZG: 2, FR: 2, NE: 2, SO: 2, AG: 2, TG: 2, SH: 2, VS: 2, GR: 2 }
  const dr = random(4242)
  for (const c of cantons) {
    const items = [], taken = [], [x0, y0] = CENTROS[c.code]
    const ok = (x, y, h, gap) => inside(c.polys, x, y) && inside(c.polys, x, y - h) && edgeDist(c.polys, x, y) > 1.6 && edgeDist(c.polys, x, y - h) > 1.2 && !inside(lakes, x, y) && !inside(lakes, x, y - h * .6) && taken.every(([qx, qy, g]) => Math.hypot(x - qx, y - qy) > Math.max(gap, g))
    // Ciudad o pueblo de la capital: edificios alrededor de su luz
    const n = CITY[c.code] || 1
    const slots = [[0, 0], [-3.2, .8], [3.2, .6], [-1.6, 2.6], [1.8, 2.8], [-4.6, 2.9], [4.8, 2.7], [0, -2.2]]
    for (let i = 0, made = 0; i < slots.length && made < n; i++) {
      const bx = x0 + slots[i][0], by = y0 + 1.8 + slots[i][1], kind = n >= 3 ? ['b1', 'b2', 'b3'][Math.floor(dr() * 3)] : (i ? 'h' : 'b2')
      if (!inside(c.polys, bx, by) || inside(lakes, bx, by)) continue
      items.push([kind, r1(bx), r1(by)]); taken.push([bx, by, 2.4]); made++
    }
    taken.push([x0, y0, 3.4])
    // Una casita en cada pueblo, con la ventana donde está su luz
    for (const l of lights) if (l.code === c.code && !l.cap) { items.push(['h', r1(l.x), r1(l.y + 1.1)]); taken.push([l.x, l.y + 1.1, 3]) }
    // Pinos en los bosques (y alguno suelto en los campos), con aire entre ellos
    for (const t of c.own) {
      const alpine = smooth(0, 38, t.cy - lerpTable(FRONT, t.cx)) * smooth(26, 58, t.cx)
      const tries = t.kind === 'forest' ? 4 : t.kind === 'field' ? (dr() < (alpine > .5 ? .4 : .07) ? 1 : 0) : 0
      for (let i = 0; i < tries; i++) {
        const px = t.cx + (dr() - .5) * 5.5, py = t.cy + (dr() - .5) * 5, size = .8 + dr() * .4
        if (ok(px, py, 5.8 * size, 2.3)) { items.push(['p', r1(px), r1(py), Math.round(size * 100) / 100]); taken.push([px, py, 0]) }
      }
    }
    c.decor = items.sort((a, b) => a[2] - b[2])
  }
  return { cantons, lakes, lakeBox, lights, overlaps }
}


function buckets(list, color) {
  const groups = new Map()
  for (const t of list) {
    const fill = color(t)
    const [[ax, ay], [bx, by], [cx, cy]] = t.p
    groups.set(fill, (groups.get(fill) || '') + `M${ax} ${ay}l${bx - ax} ${by - ay} ${cx - bx} ${cy - by}z`)
  }
  return [...groups]
}

const { cantons, lakes, lakeBox, lights, overlaps } = model()
const wet = t => t.wet ??= inside(lakes, t.cx, t.cy) || edgeDist(lakes, t.cx, t.cy) < t.rad
const relief = cantons.map(c => {
  const lake = overlaps(c.box, lakeBox) ? buckets(c.land.filter(wet), t => t.lake) : []
  return `  ${c.code}: { land: ${JSON.stringify(buckets(c.land, t => SHADES[t.kind][t.level]))}, lake: ${JSON.stringify(lake)}, decor: ${JSON.stringify(c.decor)} },`
}).join('\n')
const out = `// Generado por scripts/generar-mapa-navideno.mjs. No lo edites a mano: cambia el script y vuelve a ejecutarlo.
// Por cantón: facetas de tierra y de lago agrupadas por color, como [color, trazado SVG], y la decoración:
// [tipo, x, y, tamaño] con p = pino, h = casita, b1/b2/b3 = edificios de ciudad (x, y es la base). viewBox "-4 -6 360 238".
export const RELIEVE = {
${relief}
}

// Luces de los pueblos: [cantón, x, y, capital (1) o pueblo (0)].
export const LUCES = ${JSON.stringify(lights.map(l => [l.code, r1(l.x), r1(l.y), l.cap ? 1 : 0]))}
`
const target = fileURLToPath(new URL('../src/pages/navidad/mapa-relieve.js', import.meta.url))
writeFileSync(target, out)
const count = k => cantons.reduce((n, c) => n + c.decor.filter(d => d[0][0] === k).length, 0)
console.log(`mapa-relieve.js: ${Math.round(out.length / 1024)} KB, ${cantons.reduce((n, c) => n + c.land.length, 0)} facetas, ${lights.length} luces, ${count('p')} pinos, ${count('h')} casas, ${count('b')} edificios`)
