// Same seeded sequence and closed cubic splines as the reference map.
function stageRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function curve(points) {
  const count = points.length;
  const format = v => v.toFixed(1);
  let d = `M${points[0].map(format).join(' ')}`;
  for (let i = 0; i < count; i++) {
    const a = points[(i + count - 1) % count], b = points[i];
    const c = points[(i + 1) % count], e = points[(i + 2) % count];
    const control = [
      b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6,
      c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6,
    ];
    d += 'C' + [...control, ...c].map(format).join(' ');
  }
  return d + 'Z';
}

function hill(cx, cy, random) {
  const f1 = random() * 6.28, f2 = random() * 6.28;
  const a = .1 + random() * .07, b = .05 + random() * .05;
  const stretch = 1.1 + random() * .3;
  const dx = (random() - .5) * 7, dy = (random() - .5) * 6;
  let svg = '';
  for (let n = 7; n >= 1; n--) {
    const x = cx + dx * (7 - n), y = cy + dy * (7 - n);
    const points = Array.from({length: 26}, (_, j) => {
      const t = j / 26 * 6.2832;
      const r = n * 25 * (1 + a * Math.sin(2*t + f1) + b * Math.sin(3*t + f2 + n*.3));
      return [x + Math.cos(t)*r*stretch, y + Math.sin(t)*r];
    });
    svg += `<path d="${curve(points)}"${n%3===0?' class="maestra"':''}/>`;
  }
  const elevation = Math.round((900 + random()*2000) / 10) * 10;
  return svg + `<g class="cima" transform="translate(${(cx+dx*6).toFixed(1)} ${(cy+dy*6).toFixed(1)})"><path d="M0-5.5 5.5 4h-11z"/><text y="17">${elevation}</text></g>`;
}

export function topo(stage, height) {
  const random = stageRandom(stage * 131 + 7);
  const first = stage % 2 === 0 ? 16 : 324;
  const hills = hill(first, height * .26, random) + hill(340 - first, height * .7, random);
  return `<svg class="topo" viewBox="0 0 340 ${height}" preserveAspectRatio="none" aria-hidden="true">${hills}</svg>`;
}
