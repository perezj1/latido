import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {mockAccounts} from './mock-accounts.mjs';
const base=process.env.DICCIO_TEST_URL||'http://127.0.0.1:5281';
const dev=process.env.DICCIO_DEV_URL||'http://127.0.0.1:5280';
const reference=process.env.DICCIO_REFERENCE_URL||'http://127.0.0.1:8000/disenos/diccio.html';
const out=new URL('../output/diccio/17/',import.meta.url),gallery=[];
await mkdir(out,{recursive:true});
const fonts=await Promise.all([300,400,500,600,700,800].map(async weight=>{
 const data=await readFile(new URL(`../node_modules/@fontsource/poppins/files/poppins-latin-${weight}-normal.woff2`,import.meta.url));
 return `@font-face{font-family:Poppins;font-weight:${weight};src:url(data:font/woff2;base64,${data.toString('base64')})}`;
}));

async function ready(page,url,selector){
 await page.goto(url);
 await page.locator(selector).first().waitFor();
 await page.locator('#carga').waitFor({state:'detached'});
 await page.evaluate(()=>document.fonts.ready);
}

async function compare(browser,name,theme,width,height,fondo){
 const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 try{
  const onboarding=fondo==='bienvenida';
  const perfil={nombre:'Ángela',nivel:'A1',suizo:'si',fondo:onboarding?'suave':fondo,temas:['basicos','papeles'],aviso:{on:true,hora:'19:00',dias:[0,1,2,3,4,5,6],npal:true,pal:3,que:'mix',desde:'09:00',hasta:'21:00'}};
  const state={v3:1,onb:onboarding?0:1,pista:1,perfil,aj:{tema:theme},w:Object.fromEntries(Array.from({length:42},(_,i)=>['demo'+i,{v:1,ok:1,am:{significa:1}}]))};
  if(onboarding)state._onboarding={d:perfil,i:11};
  await mockAccounts(ctx,{authenticated:true,state});
  await ctx.route('https://fonts.googleapis.com/**',route=>route.fulfill({contentType:'text/css',body:fonts.join('\n')}));
  await ctx.addInitScript(({state,origin})=>{
   if(location.origin===origin)localStorage.setItem('diccio-latido-v1',JSON.stringify({...state,cuenta:{correo:'ana@example.test'}}));
   if(window.Notification)Notification.requestPermission=()=>{throw Error('permiso inesperado')};
  },{state,origin:new URL(reference).origin});
  if(onboarding)await ctx.route(reference,async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace('if(!S.onb)abrirOnb();',"if(!S.onb){abrirOnb();O.i=PASOS.findIndex(p=>p.k==='aviso');pintaOnb()}")});
  });
  // Solo el servidor local de desarrollo recibe el reparto de prueba.
  await ctx.route(dev+'/src/comparison.js*',async route=>{
   const response=await route.fetch();
   const body=(await response.text()).replace('void juego;',`
    const k=juego==='todos'?.7:.6,th=juego==='todos'?3.6:3.2;
    return {personas:2418,maximo:juego==='todos'?1240:500,barras:Array.from({length:20},(_,i)=>Math.pow(i+.5,k)*Math.exp(-(i+.5)/th))};`);
   await route.fulfill({response,body});
  });
  const app=await ctx.newPage(),design=name==='chromium'?await ctx.newPage():null;
  const pages=[app,design].filter(Boolean);
  for(const p of pages){p.setDefaultTimeout(6500);p.on('pageerror',err=>errors.push(err.message))}
  const both=fn=>Promise.all(pages.map(fn));
  const click=selector=>both(p=>p.locator(selector).first().click());
  const center=selector=>both(p=>p.locator(selector).first().evaluate(n=>n.scrollIntoView({block:'center'})));
  async function capture(key){
   const id=`${name}-${theme}-${width}-${fondo}-${key}`;
   await both(p=>p.screenshot({path:fileURLToPath(new URL(id+(p===app?'-app.png':'-diseno.png'),out))}));
   if(design)gallery.push(id);
  }
  if(onboarding){
   await both(p=>ready(p,p===app?base+'/yo':reference,'[data-a=onbPal]'));
   await capture('paso');
   await click('[data-a=onbPal][data-v="5"]');
   await click('[data-a=onbSwPal]');
   assert.equal(await app.locator('[data-a=onbPal]').count(),0);
   await click('[data-a=onbSwPal]');
   assert.equal(await app.locator('[data-a=onbPal][aria-pressed=true]').textContent(),'5');
   // WebKit cancela el fetch de visibilitychange al salir. Esperar a la escritura simulada.
   if(name==='webkit')await app.waitForResponse(r=>r.url().includes('/rest/v1/diccio_progreso?')&&r.request().method()==='PATCH');
   await app.reload();await app.locator('[data-a=onbPal][data-v="5"][aria-pressed=true]').waitFor();
  }else{
   if(fondo==='suave'){
    await both(p=>ready(p,p===app?base+'/yo':reference+'#yo','#cmp'));
    await center('#cmp');
    assert.equal(await app.locator('.cmp-top b').textContent(),'42');
    assert.match(await app.locator('.cmp-frase').textContent(),/Pronto/);
    assert.equal(await app.locator('.histo').count(),0);
    await capture('sin-datos');
    if(design){
     await ready(app,dev+'/yo','#cmp .histo');await center('#cmp');
     assert.equal(await app.locator('.barras i').count(),20);
     assert.equal(await app.locator('.mini-ficha b').textContent(),'Á');
     await capture('reparto');
     await both(async p=>{
      await p.locator('[data-a=cmpG]').first().focus();
      for(let i=0;i<2;i++)await p.keyboard.press('Tab');
      await p.keyboard.press('Enter');
     });
     assert.equal(await app.locator('.cmp-top b').textContent(),'0');
     assert.equal(await app.locator('.mini-ficha').count(),0);
     await capture('cero');
     await app.locator('[data-a=cmpG]').last().click();
     assert.ok(await app.locator('[data-a=cmpG]').last().evaluate(b=>b.getBoundingClientRect().right<=b.parentElement.getBoundingClientRect().right+1));
    }
   }
   await both(p=>ready(p,p===app?base+'/yo/notificaciones':reference+'#notificaciones','#avs'));
   const word=()=>app.locator('.bl-n strong').innerText();
   const initial=await word();await click('.bl-n');assert.notEqual(await word(),initial);
   assert.equal(await app.locator('.bloqueo').evaluate(n=>n.offsetHeight),290);
   assert.ok(await app.locator('#avs').evaluate(n=>n.scrollWidth<=n.clientWidth));
   await both(async p=>{
    await p.locator('[data-a=swPal]').focus();await p.keyboard.press('Tab');await p.keyboard.press('Enter');
   });
   assert.match(await app.locator('.horas').innerText(),/Llegará a las 09:00/);
   await capture('una');
   await click('[data-a=avPal][data-v="5"]');
   await center('#avHasta');
   assert.match(await app.locator('.horas').innerText(),/09:00 · 12:00 · 15:00 · 18:00 · 21:00/);
   await capture('cinco');
   await click('[data-a=swPal]');
   assert.equal(await app.locator('[data-a=avPal]').count(),0);
   await both(p=>p.locator('.bloqueo').evaluate(n=>n.scrollIntoView({block:'start'})));
   await capture('apagado');
   await click('[data-a=swPal]');
   await center('[data-a=probarNoti]');
   await capture('racha');
   const days=await app.locator('.dias button').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
   assert.equal(days.length,7);
   assert.ok(days.every(d=>d.y===days[0].y&&d.width>=44&&d.height>=44),JSON.stringify(days));
   const preview=await word();
   await both(async p=>{await p.locator('[data-a=avQue]').last().focus();await p.keyboard.press('Tab');await p.keyboard.press('Enter')});
   await app.locator('#notiban.on').waitFor();
   assert.equal(await app.locator('#notiban strong').innerText(),preview);
   assert.ok(await app.locator('#notiban').evaluate(n=>n===document.activeElement&&getComputedStyle(n).transform==='none'));
   await capture('aviso');
   await app.keyboard.press('Enter');if(design)await design.locator('#notiban').click();
   await app.locator('#hoja h3').waitFor();
   assert.equal((await app.locator('#hoja h3').textContent()).replaceAll(/\s/g,''),preview.replaceAll(/\s/g,''));
   await capture('ficha');
   await app.locator('#hoja .velo').click({position:{x:80,y:10}});
   if(width===390&&theme==='dia'&&fondo==='suave'){
    await app.locator('#avDesde').fill('10:15');await app.locator('#avDesde').blur();
    await app.locator('[data-a=avQue][data-v=repaso]').click();
    await app.locator('[data-a=probarNoti]').click();
    await app.locator('#notiban').waitFor({state:'detached',timeout:7500});
    await app.reload();await app.locator('#avs').waitFor();
    assert.equal(await app.locator('#avDesde').inputValue(),'10:15');
    assert.equal(await app.locator('[data-a=avQue][aria-pressed=true]').innerText(),'Repaso');
    await app.locator('.notifications .tb button').click();
    await app.waitForURL('**/yo');
    assert.match(await app.locator('[data-a=avisos] small').innerText(),/5 palabras al día · 10:15–21:00/);
    await app.locator('[data-a=avisos]').click();await app.waitForURL('**/yo/notificaciones');
   }
  }
  assert.deepEqual(errors,[]);
  console.log(name,theme,width,fondo,'OK');
 }catch(error){console.error(name,theme,width,fondo,errors);throw error}
 finally{await ctx.close()}
}

for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  for(const [width,height] of name==='chromium'?[[375,667],[390,844],[1280,900]]:[[390,844]]){
   for(const theme of name==='chromium'?['dia','noche']:['dia']){
    await Promise.all(['suave','alpes','bienvenida'].map(fondo=>compare(browser,name,theme,width,height,fondo)));
   }
  }
 }finally{await browser.close()}
}
await writeFile(new URL('index.html',out),`<!doctype html><html lang="es"><meta charset="utf-8"><title>Diccio · Notificaciones y comparación</title>
<style>body{background:#f4f6fb;color:#1d2230;font-family:system-ui;max-width:1250px;margin:auto}img{width:49%;vertical-align:top}h2{font-size:16px}</style>
<h1>Notificaciones y comparación</h1><p>Aplicación a la izquierda y diseño a la derecha. Los datos de ejemplo solo se usan en las pruebas. En «sin datos» se compara la versión pública con la maqueta.</p>
${gallery.sort().map(id=>`<h2>${id}</h2><img loading="lazy" src="${id}-app.png" alt="Aplicación"><img loading="lazy" src="${id}-diseno.png" alt="Diseño">`).join('')}</html>`);
