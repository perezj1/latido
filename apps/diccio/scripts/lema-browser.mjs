import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {mockAccounts} from './mock-accounts.mjs';

const dev=process.env.DICCIO_DEV_URL||'http://127.0.0.1:5280';
const reference=process.env.DICCIO_REFERENCE_URL||'http://127.0.0.1:8000/disenos/diccio.html';
const out=new URL('../output/diccio/19/',import.meta.url),gallery=[];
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

// En desarrollo y en la maqueta solo fijamos el orden del vocabulario.
async function seed(route){
 const response=await route.fetch();
 const body=(await response.text())
  .replace('function rellenar(){',`function rellenar(){
   if(!cola.length){cola=['See','fein','Tram','Uf Widerluege'].map(w=>PAL.find(p=>p.w===w));
    if(S.perfil.fondo==='alpes')cola.unshift(cola.splice(2,1)[0]);diaP=cola[0];cola.push({...cola[0],ej:''},...PAL.slice(0,8));return}`)
  .replace('function abrirTarjetas(ps,o={}){',"function abrirTarjetas(ps,o={}){ps=[POR.Lehrerin,POR.See,POR.gehen];o={orden:true,titulo:'Para repasar'};")
  .replace('function verPalabra(p){','function verPalabra(p){return;')
  .replace('function nuevaPartida(o){',"function nuevaPartida(o){o.orden=[POR.See,POR.See];")
  .replace(/function palNoti\([^)]*\)\{/,"$&return POR.Termin;");
 await route.fulfill({response,body});
}
async function run(browser,name,theme,width,height,fondo){
 const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 try{
  const state={v3:1,onb:1,pista:1,perfil:{nombre:'Ana',nivel:'A1',dia:5,fondo,suizo:'si'},aj:{tema:theme,color:true,trad:true},
   dia:{f:new Date().toLocaleDateString('sv-SE'),vistas:['See','morgen','Brot','Schnee','Wochenende']},
   favs:['Tram','danke','heute'],listas:[{id:'repaso',n:'Para repasar',ids:['See']}],
   hist:['See','morgen','Brot','Schnee','Wochenende','Arzt','Zug','Schlüssel','Aufenthaltsbewilligung','gehen','Termin','Lehrerin','Haus','Tag','Bus','Wasser','Milch','Kaffee','Tisch','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag','Frau','Mann','Kind'].map((w,i)=>[w,Date.now()-i*1000])};
  await mockAccounts(ctx,{authenticated:true,state});
  await ctx.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:fonts.join('\n')}));
  await ctx.addInitScript(({origin,state})=>{
   if(location.origin===origin)localStorage.setItem('diccio-latido-v1',JSON.stringify({...state,cuenta:{correo:'ana@example.test'}}));
  },{origin:new URL(reference).origin,state});
  await ctx.route(reference,seed);
  await ctx.route(dev+'/src/runtime.js*',seed);
  const app=await ctx.newPage(),design=name==='chromium'?await ctx.newPage():null;
  const pages=[app,design].filter(Boolean);
  for(const p of pages){p.setDefaultTimeout(6000);p.on('pageerror',err=>errors.push(err.message))}
  const both=fn=>Promise.all(pages.map(fn));
  const click=sel=>both(p=>p.locator(sel).first().click());
  const section=(path,hash,sel)=>both(async p=>{
   if(p===design)return ready(p,reference+'#'+hash,sel);
   if(path==='/descubre')return ready(p,dev+path,sel);
   if(await p.locator('#quiz').count())await p.locator('#quiz .qtop button').click();
   const tab={'/mochila':'bolsillo','/juega':'juegos','/yo/notificaciones':'yo'}[path];
   await p.locator('#barra [data-v="'+tab+'"]').click();
   if(tab==='yo')await p.locator('[data-a=avisos]').click();
   await p.locator(sel).first().waitFor();
  });
  async function capture(key){
   const id=`${name}-${theme}-${width}x${height}-${fondo}-${key}`;
   await both(p=>p.screenshot({path:fileURLToPath(new URL(id+(p===app?'-app.png':'-diseno.png'),out))}));
   if(design)gallery.push(id);
  }
  await section('/descubre','descubre','#feed .pal .acc3');
  const deck=fondo==='alpes'?['Tram, das','See, der','fein','Uf Widerluege']:['See, der','fein','Tram, das','Uf Widerluege'];
  for(const [index,expected] of deck.entries()){
   const card='#feed .pal[data-i="'+index+'"]';
   if(index){
    await both(p=>p.locator(card).evaluate(n=>n.scrollIntoView({block:'start'})));
    await app.waitForFunction(sel=>!document.querySelector(sel+' article').inert,card);
   }
   const button=app.locator(card+' [data-a=frase]'),ej=app.locator(card+' .ej');
   assert.equal(await app.locator(card+' h2').textContent(),expected.split(', ').reverse().join(' '));
   if(expected.includes(","))assert.equal(await app.locator(card+' .w .art').evaluate(n=>getComputedStyle(n).fontWeight),'600');
   else assert.equal(await app.locator(card+' .w .art').count(),0);
   assert.equal(await app.locator(card+' .pron').getAttribute('aria-label'),'Escuchar '+expected.split(',')[0]);
   assert.equal(await app.locator(card+' .esquina').count(),expected==='See, der'?0:1);
   if(!index){
    assert.equal(await app.locator(card+' .chipdia').count(),1);
    const menu=app.locator(card+' .mas2');
    await menu.focus();await app.keyboard.press('Enter');
    assert.equal(await app.locator('#hoja .aj').count(),3);
    await app.keyboard.press('Escape');
    await menu.focus();await app.keyboard.press('Tab');
    assert.ok(await app.locator(card+' .pron').evaluate(b=>b===document.activeElement));
    await app.keyboard.press('Enter');
    const save=app.locator(card+' .mk');
    await save.focus();
    for(const key of ['Enter','Space']){
     await app.keyboard.press(key);
     assert.equal(await save.getAttribute('aria-pressed'),String(key==='Space'));
     assert.equal(await save.innerText(),key==='Space'?'Guardada':'Guardar');
    }
    await save.evaluate(b=>b.blur());
    await app.locator('#aviso.on').waitFor({state:'hidden'});
   }
   assert.equal(await button.getAttribute('aria-expanded'),'false');
   assert.equal(await button.getAttribute('aria-controls'),await ej.getAttribute('id'));
   assert.equal(await button.getAttribute('aria-label'),'Ver en una frase');
   assert.ok((await button.boundingBox()).height>=56);
   assert.ok(await ej.isHidden());
   await capture(index+'-cerrada');
   await both(async p=>{await p.locator(card+' [data-a=decir]').focus();await p.keyboard.press('Tab');await p.keyboard.press('Enter')});
   assert.ok(await button.evaluate(b=>b===document.activeElement&&b.matches(':focus-visible')&&getComputedStyle(b).outlineStyle!=='none'));
   assert.equal(await button.getAttribute('aria-expanded'),'true');
   assert.equal(await button.getAttribute('aria-label'),'Ocultar la frase');
   assert.ok(await ej.isVisible());
   assert.ok(await ej.locator('small').isVisible());
   assert.equal(await ej.evaluate(n=>getComputedStyle(n).animationName),'none');
   const overflow=await app.locator(card+' article').evaluate(n=>[n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]);
   assert.ok(overflow.every(v=>v<=1),expected+' '+overflow);
   await both(p=>p.locator(card+' [data-a=frase]').evaluate(n=>n.blur()));
   await capture(index+'-abierta');
   await both(p=>p.locator(card+' [data-a=frase]').focus());
   await both(p=>p.keyboard.press('Space'));
   assert.equal(await button.getAttribute('aria-expanded'),'false');
   assert.ok(await ej.isHidden());
   if(expected==='fein'){
    await click(card+' [data-a=mas]');await capture('menu');await click('#hoja [data-a=info]');
    assert.equal(await app.locator('#hoja h3').textContent(),expected);
    assert.ok(await app.locator('#hoja').getByText('Ejemplo',{exact:true}).isVisible());
    await capture('ficha');await both(p=>p.keyboard.press('Escape'));
   }
  }
  assert.equal(await app.locator('#feed .pal[data-i="4"] [data-a=frase]').count(),0);
  assert.equal(await app.locator('#feed .pal[data-i="4"] .acc3 button').count(),2);
  await both(p=>p.locator('#feed .pal[data-i="4"]').evaluate(n=>n.scrollIntoView({block:'start'})));
  await capture('sin-ejemplo');
  if(fondo==='suave'){
   await section('/mochila','mochila','[data-a=subB][data-v=vistas]');
   await capture('guardadas');
   await click('[data-a=subB][data-v=vistas]');
   assert.equal(await app.locator('.lpal .lema').filter({hasText:'Aufenthaltsbewilligung, die'}).count(),1);
   assert.ok(await app.locator('.lpal .lema').evaluateAll(ns=>ns.every(n=>n.scrollWidth<=n.clientWidth+1)));
   await capture('vistas');
   await click('.lpal [data-a=info][data-v=See]');
   await capture('ficha-see');
   const saved=app.locator('.ficha-acc [data-a=marcar]');
   assert.ok(await app.locator('.ficha-acc button').evaluateAll(bs=>bs.length===2&&bs.every(b=>b.scrollWidth<=b.clientWidth)));
   for(const [step,pressed] of [true,false,true].entries()){
    assert.equal(await saved.getAttribute('aria-pressed'),String(pressed));
    assert.equal((await saved.textContent()).trim(),pressed?'Guardada':'Guardar');
    if(step<2)await saved.press('Enter');
   }
   await both(p=>p.keyboard.press('Escape'));
   await section('/juega','juega','[data-a=tarjetas]');
   await click('[data-a=tarjetas]');
   assert.equal(await app.locator('.flash .lado .w').first().textContent(),'die Lehrerin');
   await app.locator('#aviso.on').waitFor({state:'hidden'});
   await capture('tarjetas');await click('#tarj .qtop button');
   await click('[data-a=modo][data-v=articulo]');
   assert.equal(await app.locator('.prompt .study').textContent(),'Seesé');
   assert.equal(await app.locator('.prompt .art').count(),0);
   await click('#quiz .op.der');
   assert.equal(await app.locator('.fb .study .art').textContent(),'der');
   await capture('respuesta');
  }
  await section('/yo/notificaciones','notificaciones','.bl-n');
  assert.equal(await app.locator('.bl-n strong').textContent(),'Termin, der');
  assert.equal(await app.locator('.bl-n .noti div>span').textContent(),'cita');
  await capture('notificaciones');
  await click('[data-a=probarNoti]');
  assert.equal(await app.locator('#notiban strong').textContent(),'Termin, der');
  assert.equal(await app.locator('#notiban .noti div>span').textContent(),'cita');
  assert.deepEqual(errors,[]);
  console.log(name,theme,width,fondo,'OK');
 }catch(error){console.error(name,theme,width,fondo,errors);throw error}
 finally{await ctx.close()}
}
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  for(const [width,height] of name==='chromium'?[[375,812],[375,667],[390,844],[1280,900]]:[[390,844]]){
   await Promise.all((name==='chromium'?['dia','noche']:['dia']).map(async theme=>{
    await Promise.all(['suave','alpes'].map(fondo=>run(browser,name,theme,width,height,fondo)));
   }));
  }
 }finally{await browser.close()}
}
await writeFile(new URL('index.html',out),`<!doctype html><html lang="es"><meta charset="utf-8"><title>Diccio · Palabras</title>
<style>body{background:#f4f6fb;color:#1d2230;font-family:system-ui;max-width:1250px;margin:auto}img{width:49%;vertical-align:top}h2{font-size:16px}</style>
<h1>Palabras y frases</h1><p>Aplicación a la izquierda y diseño a la derecha.</p>
${gallery.sort().map(id=>`<h2>${id}</h2><img loading="lazy" src="${id}-app.png" alt="Aplicación"><img loading="lazy" src="${id}-diseno.png" alt="Diseño">`).join('')}</html>`);
