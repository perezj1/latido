import {chromium,webkit} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import {mkdir,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const out='output/diccio/29',reference='http://127.0.0.1:8000/disenos/diccio.html';
await mkdir(out+'/referencia',{recursive:true});
const fonts=await Promise.all([300,400,500,600,700,800].map(async weight=>{
 const data=await readFile('node_modules/@fontsource/poppins/files/poppins-latin-'+weight+'-normal.woff2');
 return `@font-face{font-family:Poppins;font-weight:${weight};src:url(data:font/woff2;base64,${data.toString('base64')})}`;
}));
const setup=`
window.profileTest=(theme,progress,guest)=>{
 S.aj.tema=theme;S.perfil.nombre=progress?'Lucía':'';S.perfil.nivel=progress?'A1':'A0';
 S.g.niv=progress?['A1']:[];S.g.med={};S.test=0;S.racha={n:progress?8:0,f:hoy()};
 S.dias=progress?[hoy()]:[];S.camino=progress?{0:6,1:6,2:6}:{};S.w={};
 if(progress){
  MEDALLAS.slice(0,7).forEach(m=>S.g.med[m.id]=1);
  PAL.slice(0,159).forEach((p,i)=>S.w[p.id]={v:1,ok:i<155?3:0,c:i<135?3:0,d:i<64?['a','b','c']:[],am:i<155?{significa:1}:{}});
 }
 S.cuenta=guest?null:{correo:'ana@example.test',formas:['correo']};
 aplicarTema();irTab('yo');
};`;
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const ctx=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
  const state={v3:1,onb:1,pista:1,perfil:{nivel:'A0',nombre:'',dia:5,fondo:'suave'},seguir:['basicos','papeles','salud','trabajo']};
  await mockAccounts(ctx,{authenticated:true,state});
  await ctx.addInitScript(state=>{
   if(location.port==='8000')localStorage.setItem('diccio-latido-v1',JSON.stringify(state));
  },state);
  await ctx.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:fonts.join('\n')}));
  await ctx.route(reference,async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace('function vYoN(){',setup+'\nfunction vYoN(){')});
  });
  await ctx.route('**/src/runtime.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+setup+`
    window.extremeProfile=()=>{
     S.g.niv=[...NIV6];S.test=1;S.seguir=[];S.perfil.nombre='Un nombre muy largo '.repeat(20);
     S.perfil.aviso.npal=false;S.perfil.aviso.on=true;irTab('yo');
    };`});
  });
  await ctx.route('**/src/comparison.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace('void juego;',`
    if(!window.simulatedDistribution)return null;
    return {personas:2418,maximo:173,barras:Array.from({length:20},(_,i)=>(i+.5)**.7*Math.exp(-(i+.5)/3.6))};`)});
  });
  const app=await ctx.newPage(),ref=engine===chromium?await ctx.newPage():null,errors=[];
  const both=fn=>Promise.all([app,ref].filter(Boolean).map(fn));
  await both(async p=>{
   p.setDefaultTimeout(5000);
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
   await p.goto(p===app?'http://127.0.0.1:5280/yo':reference+'#yo');
   await p.locator('.yo-cab').waitFor();
   await p.locator('#carga').waitFor({state:'detached'});
   await p.evaluate(()=>document.fonts.ready);
  });
  const action=a=>app.locator('[data-a="'+a+'"]').first();
  const tiles=['ajDia','temasFeed','fondos','estilos','avisos','test','instalar','compartirApp'];
  assert.equal(await app.locator('.yo-cta,.compc,.yo-cab [data-a=compartirApp]').count(),0);
  assert.doesNotMatch(await app.locator('.yo2').innerText(),/Tu alemán|Tu Diccio/);
  assert.deepEqual(await app.locator('.yt').evaluateAll(ns=>ns.map(n=>n.dataset.a)),tiles);
  assert.deepEqual(await app.locator('.yo2>.card').evaluateAll(ns=>ns.map(n=>n.classList[1])),['hoyc','nivc','sabesc','cmp2','medallasc','postc','postc']);
  await action('cmpHoja').click();
  assert.match(await app.locator('#cmp').innerText(),/Pronto/);
  await app.keyboard.press('Escape');
  for(const [width,height] of [[375,812],[390,844],[375,667],[1280,900]]){
   await both(p=>p.setViewportSize({width,height}));
   for(const theme of ['dia','noche'])for(const progress of [false,true]){
    await both(p=>p.evaluate(([t,v])=>{window.simulatedDistribution=true;window.profileTest(t,v,v)},[theme,progress]));
    const prefix=[width+'x'+height,theme,progress?'progreso':'nuevo'].join('-');
    const capture=async (tag,selector)=>{if(ref)await both(async p=>{
     if(selector)await p.locator(selector).first().evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
     await p.screenshot({path:out+(p===ref?'/referencia/':'/')+prefix+'-'+tag+'.png',animations:'disabled'});
    })};
    assert.equal(await app.locator('.yo-cta').count(),Number(progress));
    assert.equal(await app.locator('.yo-q h1').innerText(),progress?'Lucía':'Tu espacio');
    assert.deepEqual(await app.locator('.yo-chip').allInnerTexts(),progress?['Nivel A1','8 días']:['Haz el test','Sin racha']);
    assert.equal(await app.locator('.nivc2 h3').innerText(),progress?'Nivel A1':'Tu primer color');
    assert.equal(await app.locator('.postc:not(.rs-yo) .posts button').count(),9);
    assert.equal(await app.locator('.cmp2-b i').count(),20);
    assert.ok(await app.locator('.yo-chips').evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.offsetHeight===28),prefix);
    assert.ok(await app.locator('.yo2').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
    await capture('perfil','.yo-cab');
    await capture('progreso','.hoyc');
    await capture('logros','.cmp2');
    await both(p=>p.locator('[data-a=cmpHoja]').click());
    await capture('comparacion');
    assert.equal(await app.locator('.histo .barras i').count(),20);
    await app.locator('[data-a=cmpG][data-v=dice]').click();
    assert.equal(await app.locator('#cmp .cmp-top b').innerText(),'0');
    assert.equal(await app.locator('#cmp [aria-pressed=true]').getAttribute('data-v'),'dice');
    if(progress)assert.match(await app.locator('.cmp2-n').innerText(),/155 palabras/);
    await both(p=>p.keyboard.press('Escape'));
   }
   console.log(engine.name(),width,height,'OK');
  }
  await app.evaluate(()=>window.profileTest('dia',false,false));
  assert.equal(await app.locator('.yt[data-a=avisos]').getAttribute('aria-label'),'Notificaciones: 3 palabras al día · 09:00–21:00');
  assert.equal(await app.locator('.yt[data-a=ajDia]').getAttribute('aria-label'),'Objetivo diario: 5 palabras al día');
  assert.equal(await app.locator('.yt[data-a=test] small').innerText(),'Hacer test');
  await app.locator('.yo-chip').first().focus();
  for(const sel of ['.yo-chip:last-child','[data-a=ajustes]',...tiles.map(t=>'.yt[data-a='+t+']'),'.anillo','[data-a=practicarNivel]','.sabesc','.cmp2','.medallasc','.posts button']){
   await app.keyboard.press('Tab');
   assert.ok(await app.evaluate(s=>document.activeElement.matches(s+':focus-visible')&&getComputedStyle(document.activeElement).outlineStyle!=='none',sel),sel);
  }
  await app.locator('.yo-chip[data-a=test]').click();
  await app.locator('#quiz').waitFor();
  await app.keyboard.press('Escape');
  await action('ajustes').click();
  await action('miCuenta').waitFor();
  await app.keyboard.press('Escape');
  for(const [i,sel] of ['[data-a=ajDiaN]','[data-a=chipTema]','#fds','#est','#avs','#quiz','#installation-guide','.comp-g'].entries()){
   const tile=app.locator('.yt').nth(i);
   await tile.click();await app.locator(sel).first().waitFor();
   if(i===0)await app.locator('[data-a=ajDiaN][data-v="10"]').click();
   else{
    if(i===1)await app.locator('[data-a=chipTema][aria-pressed=true]').first().click();
    if(i===2)await app.locator('[data-a=fondo][data-v=oscuro]').click();
    if(i===3)await app.locator('[data-a=tema][data-v=noche]').click();
    if(i===4)await app.locator('[data-a=avPal][data-v="5"]').click();
    await app.keyboard.press('Escape');
   }
   if(i<5)assert.equal(await tile.locator('small').innerText(),['10 al día','3 temas','Oscuro','Noche','5 al día'][i]);
  }
  await app.evaluate(()=>window.extremeProfile());
  assert.equal(await app.locator('.nv-sig').count(),0);
  assert.equal(await app.locator('.yt[data-a=test] small').innerText(),'Repetir test');
  assert.equal(await app.locator('.yt[data-a=temasFeed] small').innerText(),'Todos');
  assert.equal(await app.locator('.yt[data-a=avisos] small').innerText(),'Recordatorio');
  assert.ok(await app.locator('.yo-q h1').evaluate(n=>n.scrollWidth>n.clientWidth&&getComputedStyle(n).textOverflow==='ellipsis'));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
