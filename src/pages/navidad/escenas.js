// Dibujos originales de la postal facilitada; sin entradas de usuarios.
export function createScenes() {
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]))
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const f1 = n => Math.round(n * 10) / 10
const HEART = 'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21Z'

/* ================= La postal: ilustración, sello y matasellos ================= */
// pino con tres pisos, cara iluminada a la izquierda (la luna está arriba a la izquierda) y nieve en las ramas
function pine(x, yb, h, w, dark = '#173f35', light = '#22513f', snow = '#e6ede8') {
  let s = ''
  for (let i = 0; i < 3; i++) {
    const top = yb - h + i * h * .24, base = yb - h * .08 - (2 - i) * h * .22, hw = w / 2 * (.55 + i * .22)
    s += `<path d="M${f1(x)} ${f1(top)}Q${f1(x - hw * .35)} ${f1((top + base) / 2)} ${f1(x - hw)} ${f1(base)}Q${f1(x)} ${f1(base + h * .04)} ${f1(x + hw)} ${f1(base)}Q${f1(x + hw * .35)} ${f1((top + base) / 2)} ${f1(x)} ${f1(top)}Z" fill="${dark}"/>`
    s += `<path d="M${f1(x)} ${f1(top)}Q${f1(x - hw * .35)} ${f1((top + base) / 2)} ${f1(x - hw)} ${f1(base)}Q${f1(x - hw * .4)} ${f1(base + h * .03)} ${f1(x)} ${f1(base + h * .02)}Z" fill="${light}"/>`
    s += `<path d="M${f1(x)} ${f1(top)}Q${f1(x - hw * .2)} ${f1(top + (base - top) * .3)} ${f1(x - hw * .5)} ${f1(top + (base - top) * .55)}Q${f1(x - hw * .2)} ${f1(top + (base - top) * .5)} ${f1(x + hw * .12)} ${f1(top + (base - top) * .36)}Z" fill="${snow}"/>`
  }
  return `<path d="M${f1(x - w * .04)} ${f1(yb - h * .1)}h${f1(w * .08)}V${f1(yb)}h${f1(-w * .08)}Z" fill="#2a1d17"/>` + s
}
function postScene() {
  const r = rng(12)
  let s = `<defs>
    <linearGradient id="ps-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c2824"/><stop offset="1" stop-color="#2f6253"/></linearGradient>
    <radialGradient id="ps-moon"><stop offset="0" stop-color="#f6efdc" stop-opacity=".26"/><stop offset="1" stop-color="#f6efdc" stop-opacity="0"/></radialGradient>
    <radialGradient id="ps-win"><stop offset="0" stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    <linearGradient id="ps-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf6"/><stop offset="1" stop-color="#e2e8e3"/></linearGradient>
  </defs><rect width="360" height="420" fill="url(#ps-sky)"/>`
  for (let i = 0; i < 28; i++) s += `<circle cx="${f1(r() * 360)}" cy="${f1(r() * 200)}" r="${f1(.5 + r() * .9)}" fill="#f4efe2" opacity="${(.3 + r() * .55).toFixed(2)}"/>`
  s += `<circle cx="86" cy="84" r="78" fill="url(#ps-moon)"/><circle cx="86" cy="84" r="20" fill="#f5eedb"/>`
  // montañas lejanas, pálidas, con nieve en las cumbres
  s += `<path d="M0 270V224Q36 198 64 176Q78 166 92 178L118 198Q140 176 160 168Q176 162 190 176L214 150Q232 126 252 108Q262 124 272 146Q286 170 304 184Q330 176 360 190V270Z" fill="#4c7a6c"/>`
  s += `<path d="M252 108Q262 124 272 146Q286 170 304 184Q330 176 360 190V270H268Q262 190 252 108Z" fill="#3f6b5e"/>`
  s += `<path d="M252 108Q238 123 222 143L230 141L236 149L243 140L250 146L253 131Z" fill="#eef2ee"/><path d="M252 108Q262 124 276 150L268 146L262 152L257 141L253 131Z" fill="#bccbc4"/>`
  s += `<path d="M66 174Q56 181 48 189L56 187L61 192L68 184Z" fill="#eef2ee"/><path d="M66 174Q78 172 88 182L80 182L74 188L68 184Z" fill="#bccbc4"/>`
  s += `<path d="M170 164Q160 168 152 176L160 175L165 180L171 172Z" fill="#eef2ee"/><path d="M170 164Q180 166 188 175L181 175L176 180L171 172Z" fill="#bccbc4"/>`
  // colinas intermedias
  s += `<path d="M0 304V262Q40 244 80 250Q120 256 150 240Q180 226 214 236Q250 246 280 236Q316 224 360 238V304Z" fill="#2f5c50"/><path d="M0 262Q40 244 80 250Q120 256 150 240L150 246Q120 262 80 256Q40 250 0 268Z" fill="#3a6a5d"/>`
  // bosque
  for (let x = -10; x < 370; x += 16 + r() * 22) { const h = 20 + r() * 16; s += pine(x, 296 + r() * 3, h, h * .6, '#1b4639', '#245043', '#d4dfd9') }
  for (let x = -4; x < 370; x += 22 + r() * 30) { if (x > 104 && x < 196) continue; const h = 30 + r() * 18; s += pine(x, 306 + r() * 4, h, h * .6, '#163d33', '#1e4a3f', '#dde6e0') }
  // nieve del fondo, chalet y nieve delantera
  s += `<path d="M0 420V316Q70 296 150 304Q230 312 290 300Q330 292 360 298V420Z" fill="#e8ece7"/>`
  s += `<path d="M196 334L236 346L212 354L168 341Z" fill="#cfd8d3"/>`
  // chalet: fachada iluminada, lateral en sombra, tejado nevado, ventanas cálidas
  s += `<circle cx="146" cy="312" r="58" fill="url(#ps-win)" opacity=".55"/>`
  s += `<path d="M170 296L196 289V334L170 340Z" fill="#43261c"/><path d="M120 340V296L145 270L170 296V340Z" fill="#6c3e2d"/>`
  s += `<path d="M145 263L171 257L203 293L176 300Z" fill="#dfe6e1"/><path d="M161 260h6v14l-6 2Z" fill="#43261c"/><path d="M160 259l8-1v3l-8 1Z" fill="#f4f6f2"/>`
  s += `<path d="M113 302L145 263L177 302L171 303L145 272L119 303Z" fill="#fbfbf8"/>`
  s += `<path class="smoke" d="M164 254q-7-9 1-17t0-18" fill="none" stroke="#e7eee9" stroke-width="2.6" stroke-linecap="round"/>`
  for (const [x, y] of [[124, 305], [155, 305]]) s += `<rect class="lit" style="--d:${(-r() * 3).toFixed(1)}s" x="${x}" y="${y}" width="11" height="13" fill="#f6c66a"/><path d="M${x + 5.5} ${y}v13M${x} ${y + 6.5}h11" stroke="#6c3e2d" stroke-width="1.4"/>`
  s += `<path d="M179 303l9-2.4v11l-9 2.4Z" fill="#e7b25a"/><circle cx="145" cy="285" r="4" fill="#f6c66a"/>`
  s += `<path d="M140 340V324h10v16Z" fill="#3a2118"/><circle cx="145" cy="328.5" r="2.6" fill="none" stroke="#2f6b4f" stroke-width="1.4"/><circle cx="145" cy="331" r="1" fill="#c0262d"/>`
  for (let i = 0; i <= 8; i++) { const t = i / 8, x = 116 + (174 - 116) * t, y = 304 - (1 - Math.abs(t - .5) * 2) * 37; s += `<circle cx="${f1(x)}" cy="${f1(y + 3)}" r="1.15" fill="${i % 2 ? '#ffd98a' : '#ff9f6b'}"/>` }
  s += `<path d="M0 420V352Q90 326 190 338Q280 350 360 330V420Z" fill="url(#ps-snow)"/>`
  s += `<path d="M146 341Q120 368 106 420" fill="none" stroke="#d6ded9" stroke-width="7" stroke-linecap="round"/>`
  // pinos del primer plano y sus sombras
  s += `<path d="M262 362L304 372L292 378L258 368Z" fill="#d3dbd6"/><path d="M300 376L352 388L338 395L296 382Z" fill="#d3dbd6"/>`
  s += pine(262, 364, 84, 54, '#18413a', '#245246') + pine(302, 378, 110, 68, '#163c34', '#22503f') + pine(52, 360, 58, 38, '#18413a', '#245246')
  // nieve que cae
  for (let i = 0; i < 34; i++) s += `<circle class="fl" style="--t:${(7 + r() * 7).toFixed(1)}s;--d:${(-r() * 14).toFixed(1)}s;--dx:${(r() * 18 - 6).toFixed(0)}px" cx="${f1(r() * 360)}" cy="0" r="${f1(.9 + r() * 1.5)}" fill="#fff" opacity="${(.55 + r() * .4).toFixed(2)}"/>`
  return s
}
// sello con borde perforado; con code muestra las siglas del cantón
let stampN = 0
function stampSvg(code = '') {
  const W = 84, H = 100, rr = 3.1, st = 8.4, id = 'st' + (++stampN)
  let holes = ''
  for (let x = st / 2; x < W; x += st) holes += `<circle cx="${f1(x)}" cy="0" r="${rr}"/><circle cx="${f1(x)}" cy="${H}" r="${rr}"/>`
  for (let y = st / 2; y < H; y += st) holes += `<circle cx="0" cy="${f1(y)}" r="${rr}"/><circle cx="${W}" cy="${f1(y)}" r="${rr}"/>`
  const art = code
    ? `<text x="42" y="62" text-anchor="middle" font-family="Instrument Serif, Georgia, serif" font-size="36" fill="#fff">${esc(code)}</text>`
    : `<path d="M14 74L31 47L38 56L50 37L70 74Z" fill="#fff"/><path d="M50 37L56 47L52 50L49 45L45 49L43 47Z" fill="#c0262d" opacity=".35"/><path transform="translate(55 15) scale(.55)" d="${HEART}" fill="#fff"/>`
  return `<svg viewBox="-3 -3 ${W + 7} ${H + 7}" aria-hidden="true"><defs><mask id="${id}"><rect x="-3" y="-3" width="${W + 7}" height="${H + 7}" fill="#fff"/><g fill="#000">${holes}</g></mask></defs>`
    + `<g mask="url(#${id})"><rect x="1.4" y="2" width="${W}" height="${H}" fill="#000" opacity=".16"/></g>`
    + `<g mask="url(#${id})"><rect width="${W}" height="${H}" fill="#fffdf9"/><rect x="7" y="7" width="${W - 14}" height="${H - 14}" fill="#c0262d"/>${art}`
    + `<text x="12" y="21" font-family="Instrument Serif, Georgia, serif" font-size="12" fill="#fff">2026</text><text x="42" y="86" text-anchor="middle" font-family="Poppins, sans-serif" font-size="7" font-weight="700" letter-spacing="1.8" fill="#fff">SUIZA</text></g></svg>`
}
function postmarkSvg() {
  const waves = [0, 1, 2, 3, 4].map(i => `<path d="M0 ${22 + i * 11}q9-5 18 0t18 0t18 0t18 0t16 0"/>`).join('')
  return `<svg viewBox="0 0 176 92" aria-hidden="true"><defs><path id="pm-arc" d="M99 46a33 33 0 1 1 66 0a33 33 0 1 1-66 0"/></defs>`
    + `<g fill="none" stroke="currentColor" stroke-width="1.6">${waves}<circle cx="132" cy="46" r="41"/><circle cx="132" cy="46" r="28"/></g>`
    + `<text font-family="Poppins, sans-serif" font-size="6.4" font-weight="600" letter-spacing="1" fill="currentColor"><textPath href="#pm-arc">LATIDO × ROAD TO SWISS · NAVIDAD 2026 ·</textPath></text>`
    + `<text x="132" y="45" text-anchor="middle" font-family="Instrument Serif, Georgia, serif" font-size="13" fill="currentColor">Suiza</text><text x="132" y="56" text-anchor="middle" font-family="Poppins, sans-serif" font-size="6.4" font-weight="600" letter-spacing="1" fill="currentColor">24 · XII · 26</text></svg>`
}

return { esc, rng, f1, HEART, pine, postScene, stampSvg, postmarkSvg }
}
