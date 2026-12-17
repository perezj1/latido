import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {mockAccounts,uid} from './mock-accounts.mjs';
import {backgrounds} from '../src/backgrounds.js';
import {feedContrast} from './feed-contrast.mjs';
const base=process.env.DICCIO_TEST_URL||'http://127.0.0.1:5280';
const reference=process.env.DICCIO_REFERENCE_URL||'http://127.0.0.1:8002/disenos/diccio.html';
const out=new URL(process.env.DICCIO_OUTPUT||'../output/diccio/11-15/',import.meta.url),gallery=[];
await mkdir(out,{recursive:true});
const snap=async(page,id)=>{await page.screenshot({path:fileURLToPath(new URL(id+'.png',out)),style:'#aviso{visibility:hidden!important}'});return id+'.png'};
const ready=async page=>{await page.locator('#barra').waitFor({state:'visible'});await page.locator('#carga').waitFor({state:'detached'});await page.evaluate(()=>document.fonts.ready)};
const stable=svg=>svg.replace(/e\d+/g,'SCENE');
for(const[name,engine]of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch(),errors=[],scenes=new Map();
 try{
  for(const theme of ['dia','noche'])for(const[width,height]of [[390,844],[375,667],[1280,900]]){
   const state={v3:1,onb:1,pista:0,perfil:{nombre:'Ana',fondo:'suave',dia:99},aj:{tema:theme}};
   const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
   await mockAccounts(ctx,{authenticated:true,state});
   const page=await ctx.newPage();page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/descubre');await ready(page);
   assert.equal(await page.locator('.temachip').getAttribute('aria-label'),'Elegir los temas de tus palabras');
   assert.equal(await page.locator('.temachip span').innerText(),'Temas');
   const save=page.locator('#feed article').first().locator('[data-a=marcar]');
   assert.equal(await save.innerText(),'Guardar');
   await snap(page,`${name}-${theme}-${width}-guardar-antes`);
   const synced=page.waitForResponse(response=>response.url().includes('/rest/v1/diccio_progreso')&&['POST','PATCH'].includes(response.request().method()));
   await save.click();assert.equal(await save.innerText(),'En tu mochila');
   assert.equal(await page.locator('#aviso').innerText(),'Guardada en tu mochila');
   await snap(page,`${name}-${theme}-${width}-guardar-despues`);
   await(await synced).finished();await page.waitForTimeout(150);
   await page.reload();await ready(page);assert.equal(await page.locator('#feed .mk.on').count()>0,true);
   await page.locator('.temachip').click();await page.getByRole('heading',{name:'¿Qué temas te interesan?'}).waitFor();
   await snap(page,`${name}-${theme}-${width}-temas`);await page.keyboard.press('Escape');
   await page.locator('#barra [data-v=bolsillo]').click();
   assert.equal(await page.locator('.pestas').getAttribute('aria-label'),'Apartados de tu mochila');
   assert.equal(await page.locator('.pestas [data-v=guardadas] svg path').count(),4);
   await snap(page,`${name}-${theme}-${width}-mochila`);
   await page.locator('#barra [data-v=yo]').click();await page.locator('[data-a=fondos]').click();
   assert.deepEqual(await page.locator('#fds .fnd span:not(.ff-in),#fds .ff-in b').allTextContents(),backgrounds.map(b=>b.t));
   assert.equal(await page.locator('#fds .lock,[data-a=plus]').count(),0);
   const thumbnails=await page.locator('#fds .fnd svg').evaluateAll(nodes=>nodes.map(n=>n.outerHTML));
   const key=width+'-thumbs',old=scenes.get(key);if(old)assert.deepEqual(thumbnails.map(stable),old);else scenes.set(key,thumbnails.map(stable));
   await snap(page,`${name}-${theme}-${width}-fondos`);
   await page.locator('#fds .fnd').last().evaluate(el=>el.scrollIntoView({block:'end'}));await snap(page,`${name}-${theme}-${width}-fondos-final`);
   await page.keyboard.press('Escape');
   for(const id of(width===390?backgrounds.slice(1).map(b=>b.id):['suave','montana','oscuro','valle'])){
    await page.locator('[data-a=fondos]').click();await page.locator(`#fds [data-v=${id}]`).click();await page.keyboard.press('Escape');
    await page.locator('#barra [data-v=descubre]').click();await page.locator(`.fondo-${id}`).waitFor();
    const svg=stable(await page.locator('#fondo > :first-child').evaluate(n=>n.outerHTML)),sceneKey=width+'-'+id;
    const previous=scenes.get(sceneKey);if(previous)assert.equal(svg,previous,'el paisaje cambia al cambiar el tema');else scenes.set(sceneKey,svg);
    const light=backgrounds.find(b=>b.id===id).claro;
    assert.equal(await page.locator('#feed article').first().evaluate(n=>getComputedStyle(n).color),light?'rgb(29, 34, 48)':'rgb(255, 255, 255)');
    assert.equal(await page.locator('.temachip').evaluate(n=>getComputedStyle(n).color),light?'rgb(29, 34, 48)':'rgb(255, 255, 255)');
    assert.equal(await page.locator('#app').evaluate(n=>n.classList.contains('noche')),theme==='noche');
    const appFile=await snap(page,`${name}-${theme}-${width}-${id}`);
    if(width===390){
     const ratios=await feedContrast(page);
     for(const article of ['der','die','das']){
      const word=page.locator(`#feed .pal:has(.art.${article})`).first();
      if(await word.count()){await word.evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));await page.waitForTimeout(180);ratios.push(...await feedContrast(page))}
     }
     await page.locator('#feed').evaluate(n=>n.scrollTop=0);
     await writeFile(new URL(`${name}-${theme}-${id}-contraste.json`,out),JSON.stringify(ratios,null,2));assert.deepEqual(ratios.filter(r=>r.contrast<r.required),[],`contraste ${name} ${theme} ${id}`);
    }
    if(name==='chromium'){
     let designFile=`${name}-${theme}-${width}-${id}-diseno.png`;
     if(process.env.DICCIO_REUSE_REFERENCE!=='1'){
      const design=await ctx.newPage();await design.goto(reference+'#descubre');
      await design.evaluate(s=>localStorage.setItem('diccio-latido-v1',JSON.stringify(s)),{...state,perfil:{...state.perfil,fondo:id},cuenta:{correo:'ana@example.test'}});
      await design.reload();await design.locator('#carga').waitFor({state:'detached'});await design.locator('#feed').waitFor();await design.evaluate(()=>document.fonts.ready);
      designFile=await snap(design,`${name}-${theme}-${width}-${id}-diseno`);await design.close();
     }
     gallery.push(`<section><h2>${theme} · ${width} · ${id}</h2><div><img src="${designFile}" loading="lazy"><img src="${appFile}" loading="lazy"></div></section>`);
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.locator('#barra [data-v=yo]').click();
   }
   await ctx.close();console.log(`${name}: textos y fondos ${theme} ${width}`);
  }
  // A remote old preference must also disappear after account synchronisation.
  const rows=new Map([[uid,{user_id:uid,revision:1,datos:{v3:1,onb:1,perfil:{fondo:'azul'},_sync:{clocks:{perfil:Date.now()+1000}}}}]]);
  const ctx=await browser.newContext({reducedMotion:'reduce'});await mockAccounts(ctx,{authenticated:true,state:{v3:1,onb:1},rows});
  const page=await ctx.newPage();await page.goto(base+'/descubre');await ready(page);await page.locator('.fondo-suave').waitFor();
  assert.equal(rows.get(uid).datos.perfil.fondo,'suave');await ctx.close();
  const onboard=await browser.newContext({viewport:{width:375,height:667},reducedMotion:'reduce'});
  await mockAccounts(onboard,{authenticated:true,state:{v3:1,onb:0,_onboarding:{i:12,d:{fondo:'azul'}}}});
  const welcome=await onboard.newPage();await welcome.goto(base);await welcome.locator('#onb [data-a=onbFondo]').first().waitFor();await welcome.locator('#carga').waitFor({state:'detached'});
  assert.deepEqual(await welcome.locator('#onb .fnd span:not(.ff-in),#onb .ff-in b').allTextContents(),backgrounds.map(b=>b.t));
  assert.equal(await welcome.locator('#onb [data-v=suave]').getAttribute('aria-pressed'),'true');
  await welcome.locator('#onb [data-v=oscuro]').click();assert.equal(await welcome.locator('#onb [data-v=oscuro]').getAttribute('aria-pressed'),'true');
  await snap(welcome,name+'-bienvenida-fondos');await onboard.close();
  assert.deepEqual(errors,[]);await writeFile(new URL(name+'-resultado.json',out),JSON.stringify({errors,checks:['textos y mochila','guardadas tras recarga','Temas y nombre accesible','ocho fondos sin candados','miniaturas/paisajes independientes de Día/Noche','Azul Latido remoto → Claro','fondos en bienvenida','390/375/1280 Día y Noche']},null,2));
 }finally{await browser.close()}
}
await writeFile(new URL('index.html',out),'<!doctype html><html lang="es"><meta charset="utf-8"><title>Diccio 11–15</title><style>body{font:16px system-ui;background:#eee}section>div{display:flex;gap:14px}img{width:48%;object-fit:contain;align-self:start}section{margin-bottom:30px}</style><h1>Diseño / app · fondos y textos</h1><p><a href="navegacion/index.html">Barra, Juega entero y cinco secciones</a></p>'+gallery.join(''));
