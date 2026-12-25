// Only a hint to hide the entry point. The database checks the live session on every request.
const ownerFingerprint = 'f9bd8be99e3fe35268136f15eb2bb2669622a5e6f6dce65cf061506642fb0655';
export async function showAdminEntry(user) {
  if (!user?.email || !user.id || !globalThis.crypto?.subtle) return false;
  const identity = new TextEncoder().encode(user.id + ':' + user.email.toLowerCase());
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', identity));
  return Array.from(digest, byte => byte.toString(16).padStart(2,'0')).join('') === ownerFingerprint;
}

const games = {
  significa:'¿Qué significa?', dice:'¿Cómo se dice?', articulo:'Der, die, das',
  hueco:'Rellena el hueco', escucha:'Escucha y elige', plural:'El plural', tarjetas:'Tarjetas'
};
const colors=['#F34B51','#F9A719','#03AA98','#24E2C9','#24BFE2','#4A76EF'];
const number = new Intl.NumberFormat('es-CH');
const fmt = n => number.format(Number(n)||0);
const asDate = day => new Date(day+'T12:00:00Z').toLocaleDateString('es-ES',{timeZone:'Europe/Zurich',day:'numeric',month:'short'});
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const sum = (days,key) => days.reduce((n,row)=>n+row[key],0);
export function totals(report,span) {
  const days=report.days.slice(-span);
  const answers=sum(days,'answers');
  return {joined:sum(days,'joined'), active:report.active[span], answers,
    accuracy:answers?Math.round(100*sum(days,'correct')/answers)+' %':'—'};
}
function bars(rows,empty) {
  const max=Math.max(0,...rows.map(r=>r.n));
  if(!max)return '<p class="da-empty">'+empty+'</p>';
  return rows.map(({label,sub,n,color})=>`
    <div class="da-row"><div><strong>${escape(label)}</strong><b>${fmt(n)}</b></div>
    ${sub?'<small>'+escape(sub)+'</small>':''}
    <div class="da-track" aria-hidden="true"><i style="width:${100*n/max}%;background:${color||'var(--pri)'}"></i></div></div>`).join('');
}
const section=(name,detail,content)=>`<section class="card da-section"><h3>${name}</h3><p>${detail}</p>${content}</section>`;
const metric=(value,label)=>`<div><b>${value}</b><span>${label}</span></div>`;
function selector(tag,options,value) {
  return `<div class="da-select">${options.map(([key,title])=>`<button data-group="${tag}" data-key="${key}" aria-pressed="${key===value}">${title}</button>`).join('')}</div>`;
}
function chart(report) {
  const {days}=report;
  const peak=Math.max(1,...days.map(r=>r.joined));
  return `<div class="da-chart" aria-hidden="true">${days.map(r=>`<i title="${asDate(r.day)} · ${fmt(r.joined)}" style="height:${Math.max(3,100*r.joined/peak)}%;opacity:${r.joined?1:.25}"></i>`).join('')}</div>
    <div class="da-dates"><span>${asDate(days[0].day)}</span><span>30 días</span><span>Hoy</span></div>
    <details><summary>Ver detalle diario</summary><table>
    <thead><tr><th>Día</th><th>Altas</th><th>Activos</th><th>Respuestas</th></tr></thead>
    <tbody>${[...days].reverse().map(r=>`<tr><th scope="row">${asDate(r.day)}</th><td>${fmt(r.joined)}</td><td>${fmt(r.active)}</td><td>${fmt(r.answers)}</td></tr>`).join('')}</tbody></table></details>`;
}

export function dashboard(r,words,state) {
  const time = new Date(r.asOf).toLocaleString('es-ES',{timeZone:'Europe/Zurich',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const t=totals(r,state.span);
  const rank=(r[state.words]||[]).flatMap(([id,n])=>{
    const p=words.get(id);
    return p?[{label:p.w,sub:p.niv+' · '+p.es,n}]:[];
  }).slice(0,5);
  const modes=r.games.filter(g=>Object.hasOwn(games,g.m) && (state.games!=='solved'||g.m!=='tarjetas'))
    .map(g=>({label:games[g.m],n:g[state.games]})).sort((a,b)=>b.n-a.n);
  const levels=['A0','A1','A2','B1','B2','C1','C2'].map((l,i)=>({label:i?l:'Desde cero',n:r.levels?.[l]||0,color:i?colors[i-1]:'var(--mut)'}));
  return `<p class="da-updated" role="status">Actualizado el ${time} · Hora de Zúrich</p>
  <div class="da-grid">
    <section class="da-hero">
      <h3>Nuevas cuentas de Diccio</h3>
      <div class="da-numbers">${[1,7,30].map(n=>metric(fmt(totals(r,n).joined),n===1?'Hoy':'Últ. '+n+' días')).join('')}</div>
      ${chart(r)}
    </section>
    ${section('Actividad','Personas que han visto palabras o han respondido en el periodo, incluido hoy.',
      selector('span',[[1,'Hoy'],[7,'7 días'],[30,'30 días']],state.span)+
      `<div class="da-numbers">${metric(fmt(t.active),'Activos')}${metric(fmt(t.answers),'Respuestas')}${metric(t.accuracy,'Aciertos')}</div>
      <small>Se cuentan las respuestas sincronizadas, incluidas las tarjetas y las evaluaciones.</small>`)}
    ${section('Usuarios','Las altas incluyen las cuentas pendientes de confirmación. Los accesos con una cuenta previa se cuentan por separado.',
      `<div class="da-counts">${metric(fmt(r.registered),'Cuentas creadas en Diccio')}${metric(fmt(r.verified),'De ellas, verificadas')}${metric(fmt(r.linked),'Cuentas previas con progreso')}${metric(fmt(r.onboarded),'Bienvenida completada')}${metric(fmt(r.subscribed),'Suscripciones a avisos')}</div>`)}
    ${section('Progreso acumulado','Totales del progreso guardado. Una misma palabra puede contar para varias personas.',
      `<div class="da-counts">${metric(fmt(r.rounds),'Partidas terminadas')}${metric(fmt(r.learned),'Palabras aprendidas')}</div>`)}
    ${section('Palabras','Las cinco primeras del catálogo por número de '+(state.words==='views'?'visualizaciones.':'fallos.'),
      selector('words',[['views','Más vistas'],['errors','Más falladas']],state.words)+bars(rank,'Todavía no hay datos para esta lista.'))}
    ${section('Juegos',state.games==='solved'?'Palabras distintas acertadas por persona en cada ejercicio, sumadas entre todos los jugadores.':'Respuestas registradas por tipo de ejercicio desde la publicación del panel. Incluye las rondas mixtas.',
      selector('games',[['solved','Aciertos únicos'],['attempts','Respuestas']],state.games)+bars(modes,'Todavía no hay respuestas registradas por ejercicio.'))}
    ${section('Nivel alcanzado','Usuarios con progreso según su último nivel guardado.',bars(levels,'Todavía no hay niveles guardados.'))}
    <details class="card da-section"><summary>Cómo leer los datos</summary><p>Las altas se cuentan según la fecha de creación de cada cuenta de Diccio. Una persona que entra con una cuenta previa no genera otra alta.</p><p>La actividad se estima con las respuestas y las últimas 300 palabras vistas que conserva cada cuenta. Los borrados de progreso y la actividad sin sincronizar pueden cambiar los recuentos.</p><p>Los rankings y el nivel son acumulados. Se excluyen del ranking las palabras personales.</p></details>
  </div>`;
}

export function mountDashboard(layer,client,catalog,deny) {
  const main=layer.querySelector('.da-body');
  const words=new Map(catalog.map(p=>[p.id,p]));
  const state={span:7,words:'views',games:'solved'};
  const refresh=layer.querySelector('[data-refresh]');
  let report=null,sequence=0;
  async function load(){
    const ticket=++sequence;
    report=null;
    refresh.disabled=true;
    main.innerHTML='<div role="status" class="da-empty">Cargando el resumen…</div>';
    try{
      const {data,error,status}=await client.rpc('diccio_admin_resumen');
      if(ticket!==sequence||!layer.isConnected)return;
      if(status===401||status===403||error?.code==='42501')return deny();
      if(error||!data?.days?.length)throw new Error();
      report=data;
      main.innerHTML=dashboard(report,words,state);
    }catch{
      if(ticket===sequence&&layer.isConnected)main.innerHTML='<p role="alert">No se pudo cargar el panel. Comprueba tu conexión.</p><button class="btn" data-refresh>Reintentar</button>';
    }finally{if(ticket===sequence)refresh.disabled=false}
  }
  layer.addEventListener('click',event=>{
    const target=event.target.closest('button');
    if(!target)return;
    if(target.hasAttribute('data-refresh'))return load();
    const {group,key}=target.dataset;
    if(!report||!Object.hasOwn(state,group))return;
    state[group]=group==='span'?Number(key):key;
    const open=[...main.querySelectorAll('details')].map(el=>el.open);
    const scroll=layer.scrollTop;
    main.innerHTML=dashboard(report,words,state);
    main.querySelectorAll('details').forEach((el,i)=>el.open=open[i]);
    layer.scrollTop=scroll;
    main.querySelector('[data-group="'+group+'"][aria-pressed=true]')?.focus({preventScroll:true});
  });
  function visibility(){
    if(!layer.isConnected)return;
    if(document.hidden){sequence++;report=null;main.replaceChildren()}
    else load();
  }
  document.addEventListener('visibilitychange',visibility);
  const observer=new MutationObserver(()=>{
    if(layer.isConnected)return;
    sequence++;report=null;observer.disconnect();document.removeEventListener('visibilitychange',visibility);
  });
  observer.observe(layer.parentElement,{childList:true});
  load();
}
