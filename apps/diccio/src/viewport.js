// The installed app's visible height can settle after the first layout.
export function trackViewport() {
  const root = document.documentElement;
  const viewport = window.visualViewport;
  let frame;
  function measure() {
    if (viewport && viewport.scale !== 1) return;
    const height = Math.floor(viewport?.height || window.innerHeight);
    if (height > 0) root.style.setProperty('--visible-height', height + 'px');
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measure);
  }
  measure();
  const events = [[window,'pageshow'],[window,'resize'],[document,'visibilitychange'],[viewport,'resize']];
  for (const [target, type] of events) target?.addEventListener(type, schedule);
  return () => {
    cancelAnimationFrame(frame);
    for (const [target, type] of events) target?.removeEventListener(type, schedule);
    root.style.removeProperty('--visible-height');
  };
}

export function syncStatusBar(app) {
  const meta = document.querySelector('meta[name="theme-color"]');
  const layer = app.querySelector('#carga') || app.querySelector('#capa')?.lastElementChild || app.querySelector('.onb');
  // Use the actual sky gradient or solid fill, independent of the navigation theme.
  const sky = !layer && app.querySelector('#vista #fondo svg');
  let color = sky && (sky.querySelector('stop')?.getAttribute('stop-color') || sky.querySelector('rect')?.getAttribute('fill'));
  if (!layer && !color) color = app.querySelector("#vista #fondo [data-sky]")?.dataset.sky;
  if (!color) color = getComputedStyle(app).getPropertyValue(layer?.matches('.acceso') ? '--card' : '--bg').trim();
  if (app.querySelector('#hoja.on') && !app.querySelector('#carga')) {
    // Match the backdrop of the bottom sheet.
    const base = color.slice(1).match(/../g);
    color = '#' + [15,20,35].map((v,i) => Math.round(v*.42 + parseInt(base[i],16)*.58).toString(16).padStart(2,'0')).join('');
  }
  if (meta && meta.content !== color) {
    meta.content = color;
    document.documentElement.style.setProperty('--status-color', color);
  }
}
