import {chromium,webkit,devices} from '@playwright/test';
import assert from 'node:assert/strict';
import {mockAccounts} from './mock-accounts.mjs';

const base=process.env.DICCIO_TEST_URL||'http://127.0.0.1:5281';
for(const [engine,device] of [[chromium,'Pixel 5'],[webkit,'iPhone 13']]){
 const browser=await engine.launch();
 try{
  const ctx=await browser.newContext({...devices[device],serviceWorkers:'block',reducedMotion:'reduce'});
  await mockAccounts(ctx,{authenticated:true,state:{onb:1,v3:1,pista:1,perfil:{nivel:'A1',dia:99}}});
  await ctx.route(base+'/before-back-test',r=>r.fulfill({contentType:'text/html',body:'<h1>Anterior</h1>'}));
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(6500);
  p.on('pageerror',err=>errors.push(err.message));
  const ready=async()=>{
   await p.locator('#carga').waitFor({state:'detached'});
   await p.locator('#feed').waitFor();
   await p.waitForFunction(()=>history.state?.diccioBack==='armed');
  };
  await p.goto(base+'/before-back-test');
  await p.goto(base+'/descubre');await ready();
  const length=await p.evaluate(()=>history.length);
  await p.reload();await ready();
  assert.equal(await p.evaluate(()=>history.length),length,'recargar no añade pasos');
  const active=p.locator('#feed article[aria-hidden=false]');
  await p.keyboard.press('ArrowDown');
  await p.locator('.pal[data-i="1"] article[aria-hidden=false]').waitFor();
  const word=await active.locator('h2').innerText();
  await active.locator('.mas').tap();await p.locator('#hoja [data-a=info]').tap();
  await p.goBack();await p.locator('#hoja.on').waitFor({state:'hidden'});
  assert.equal(await active.locator('h2').innerText(),word);
  await p.locator('.temachip').tap();await p.goBack();
  await p.locator('#hoja.on').waitFor({state:'hidden'});
  if(await active.locator('.frase').count()){
   await active.locator('.frase').tap();await p.goBack();
   await active.locator('.frase[aria-expanded=false]').waitFor();
  }
  await p.goBack();
  const warning=p.locator('#aviso.on').filter({hasText:'Pulsa Atrás otra vez para salir'});
  await warning.waitFor();
  assert.equal(await active.locator('h2').innerText(),word);
  await ready();
  assert.equal(await p.evaluate(()=>history.length),length);
  assert.equal(await active.locator('h2').innerText(),word);
  await p.locator('#barra [data-v=yo]').tap();
  await p.goBack();await ready();
  await p.locator('#barra [data-v=juegos]').tap();
  await p.locator('#barra [data-v=descubre]').tap();
  await p.goBack();await p.waitForURL('**/juega');
  await p.goBack();await ready();
  // No interrumpir la escritura simulada de la última palabra al salir en WebKit.
  if(engine===webkit){
   const saved=await p.waitForResponse(r=>r.url().includes('/rest/v1/diccio_progreso?')&&r.request().method()==='PATCH');
   await saved.finished();
  }
  assert.deepEqual(errors,[]);
  // Escape emite una solicitud de cierre nativa en el Chromium emulado.
  if(await p.evaluate(()=>/Android/.test(navigator.userAgent)&&!!window.CloseWatcher)){
   await p.keyboard.press('Escape');await warning.waitFor();
  }else{await p.goBack();await warning.waitFor()}
  await p.goBack();
  await p.waitForURL('**/before-back-test');
  assert.deepEqual(errors,[]);
  console.log(device,'OK: recarga, ficha, temas, frase, palabra actual, espera, pestañas y salida voluntaria');
 }finally{await browser.close()}
}
