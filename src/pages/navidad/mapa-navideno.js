import { CHRISTMAS_CANTONS } from '../../lib/navidad.js'
import { RUTAS, LAGOS, CENTROS } from '../../lib/navidad-mapa.js'

// A continuous, seeded low-poly landscape, clipped to the real canton outlines.
// The map is an illustration; the form owns the selected canton.
function random(seed) {
  return () => {
    seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6d2b79f5 | 0
    return (seed >>> 0) / 4294967296
  }
}

const rounded = value => Math.round(value * 10) / 10
const escaped = value => String(value).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]))
const path = points => `M${points.map(([x,y]) => `${rounded(x)} ${rounded(y)}`).join('L')}Z`

function bounds(points) {
  return {
    left:Math.min(...points.map(p => p[0])), right:Math.max(...points.map(p => p[0])),
    top:Math.min(...points.map(p => p[1])), bottom:Math.max(...points.map(p => p[1])),
  }
}

const overlaps = (a,b) => a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top

function landscape() {
  const r = random(202612), rows = [], facets = []
  const forest = ['#205044','#2a5d4c','#376b55','#447960','#57876b','#194638']
  const snow = ['#fbf7e9','#dfe7db','#eef0df','#c2d0c1','#e9ecdc']
  for (let y = -20; y <= 260; y += 22) {
    rows.push(Array.from({length:19}, (_,i) => [-20+i*22+(r()-.5)*13, y+(r()-.5)*13]))
  }
  const add = points => {
    const x = points.reduce((sum,p) => sum+p[0],0)/3
    const y = points.reduce((sum,p) => sum+p[1],0)/3
    const ridge = 164-x*.18
    const snowy = x > 75 && y > ridge && y < ridge+48 && r() > .2
    const palette = snowy ? snow : forest
    facets.push({bounds:bounds(points), d:path(points), color:palette[Math.floor(r()*palette.length)]})
  }
  for (let row=0; row<rows.length-1; row++) {
    for (let col=0; col<rows[row].length-1; col++) {
      const a=rows[row][col], b=rows[row][col+1], c=rows[row+1][col], d=rows[row+1][col+1]
      if ((row+col)%2) { add([a,b,c]); add([b,d,c]) }
      else { add([a,b,d]); add([a,d,c]) }
    }
  }
  return facets
}

export function buildChristmasMap() {
  const facets = landscape(), r = random(1224)
  const trees = []
  for (let y=35; y<220; y+=34) {
    for (let x=20; x<345; x+=37) {
      if (r()<.3) continue
      const tx=x+(r()-.5)*13, ty=y+(r()-.5)*12
      trees.push({x:tx,y:ty,size:8+r()*6})
    }
  }
  const houses = new Set(['ZH','BE','LU','VD','GR','TI','VS'])
  let svg = `<defs>
    <symbol id="xmas-map-tree" viewBox="0 0 18 24">
      <path d="M8 18h2v6H8z" fill="#624635"/>
      <path d="M9 0L1 12h3L0 20h18l-4-8h3Z" fill="#163e34"/>
      <path d="M9 0v20H0l4-8H1Z" fill="#2d5b46"/>
      <path d="M9 0L4 8l4-1 1 3 2-4 3 2Z" fill="#f8f2df"/>
      <path d="M4 12L0 20l7-2 2 2V10l-2 4Z" fill="#e3e9d8"/>
    </symbol>
    <symbol id="xmas-map-house" viewBox="0 0 26 25">
      <path d="M4 12L13 3l9 9v12H4Z" fill="#80563e"/>
      <path d="M13 3l9 9v12h-9Z" fill="#563b2d"/>
      <path d="M1 13L13 0l12 13-4-1-8-8-8 8Z" fill="#f9f4e6"/>
      <path d="M7 13h4v5H7Zm9 0h4v5h-4Z" fill="#ffce78"/>
      <path d="M11 24v-5h4v5Z" fill="#453a2b"/>
      <path d="M18 1h3v6h-3Z" fill="#bb4039"/>
    </symbol>
    <radialGradient id="xmas-map-warm"><stop stop-color="#ffd58a" stop-opacity=".65"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>
    ${CHRISTMAS_CANTONS.map(c => `<clipPath id="xmas-map-${c.code}"><path d="${RUTAS[c.code]}"/></clipPath>`).join('')}
  </defs>`
  svg += `<g aria-hidden="true" transform="translate(1 3)" fill="#b3c4ac" opacity=".38">${CHRISTMAS_CANTONS.map(c => `<path d="${RUTAS[c.code]}"/>`).join('')}</g>`
  svg += CHRISTMAS_CANTONS.map(c => {
    const numbers = RUTAS[c.code].match(/-?\d+(?:\.\d+)?/g).map(Number)
    const box = bounds(Array.from({length:numbers.length/2}, (_,i) => numbers.slice(i*2,i*2+2)))
    const terrain = facets.filter(f => overlaps(f.bounds,box)).map(f => `<path d="${f.d}" fill="${f.color}" stroke="${f.color}" stroke-width=".3"/>`).join('')
    const forest = trees.filter(t => t.x>=box.left-8 && t.x<=box.right+8 && t.y>=box.top-8 && t.y<=box.bottom+8)
      .map(t => `<use href="#xmas-map-tree" x="${rounded(t.x-t.size*.35)}" y="${rounded(t.y-t.size)}" width="${rounded(t.size*.75)}" height="${rounded(t.size)}"/>`).join('')
    const [x,y] = CENTROS[c.code]
    const house = houses.has(c.code) ? `<circle cx="${x}" cy="${y}" r="12" fill="url(#xmas-map-warm)"/><use href="#xmas-map-house" x="${x-5}" y="${y-8}" width="11" height="11"/>` : ''
    return `<g class="xmas-map-region" data-code="${c.code}"><title>${escaped(c.name)}</title><g clip-path="url(#xmas-map-${c.code})">${terrain}${forest}${house}</g><path class="xmas-map-border" d="${RUTAS[c.code]}"/><circle class="xmas-map-light" cx="${x}" cy="${y}" r="1.6"/></g>`
  }).join('')
  svg += `<path class="xmas-map-lakes" d="${LAGOS}"/>`
  return svg
}
