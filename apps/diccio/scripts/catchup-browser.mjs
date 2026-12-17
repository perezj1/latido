import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {mockAccounts,uid} from './mock-accounts.mjs';
const base='http://127.0.0.1:5280',reference='http://127.0.0.1:8003/disenos/diccio.html',out=new URL('../output/diccio/07-15/',import.meta.url),gallery=[];
await mkdir(out,{recursive:true});
const words=JSON.parse(await readFile(new URL('../src/data/palabras.json',import.meta.url),'utf8')).palabras,ids=words.map(p=>p.id);
const profile={nombre:'Ángela',metas:['gusto'],zona:'zh',nivel:'A1',dia:15,temas:['basicos'],suizo:'si',fondo:'suave',aviso:{on:false,hora:'19:00',dias:[]}};
const seed=theme=>({v3:1,onb:1,pista:1,plus:true,perfil:profile,aj:{tema:theme},seguir:['basicos','papeles'],favs:ids.slice(1,3),listas:[{id:'repaso',n:'Guardadas',ids:ids.slice(0,3)},{id:'qa-list',n:'Trabajo',ids:ids.slice(2,5)}],propias:[{id:'uqa',cat:'propias',tipo:'der',w:'Testbegriff',es:'concepto de prueba',ej:'Ein *Testbegriff*.',ejEs:'Un concepto de prueba.',ex:'Testbegriffe',niv:'A1',nota:'Palabra añadida por ti.'}],hist:ids.slice(0,125).map((id,i)=>[id,Date.now()-i*1000])});
const ready=async page=>{await page.locator('#barra').waitFor({state:'visible'});await page.locator('#carga').waitFor({state:'detached'});await page.evaluate(()=>document.fonts.ready)};
for(const[name,engine]of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();try{
  for(const theme of ['dia','noche'])for(const[width,height]of [[390,844],[375,667],[1280,900]]){
   const state=seed(theme),ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});await mockAccounts(ctx,{authenticated:true,state});
   const page=await ctx.newPage();page.setDefaultTimeout(12000);await page.goto(base+'/mochila');await ready(page);
   const design=name==='chromium'?await ctx.newPage():null;if(design){
    // The design includes this screen but its Yo link still opens the other sheet.
    // Expose only its existing renderer to the comparison; never change the original.
    await design.route(reference,async route=>{const response=await route.fetch(),html=(await response.text()).replace(/\n}\s*<\/script>/,'\nwindow.addEventListener("diccio:qa-seguir",()=>abrirSeguir());\n}\n</script>');await route.fulfill({response,body:html})});
    await design.goto(reference+'#mochila');await design.locator('#carga').waitFor({state:'detached'});
   }
   async function capture(label,kind,sub){
    const appFile=`${name}-${theme}-${width}-${label}-app.png`;await page.screenshot({path:fileURLToPath(new URL(appFile,out)),style:'#aviso{visibility:hidden!important}'});
    if(design){
     const saved=await page.evaluate(uid=>JSON.parse(localStorage.getItem('diccio:progress:'+uid)),uid);
     await design.evaluate(saved=>localStorage.setItem('diccio-latido-v1',JSON.stringify({...saved,onb:1,cuenta:{correo:'ana@example.test'}})),saved);
     await design.goto('about:blank');await design.goto(reference+'#'+(kind==='mochila'?'mochila':kind==='temas'?'descubre':'yo'));await design.locator('#carga').waitFor({state:'detached'});
     if(kind==='mochila')await design.locator(`[data-a=subB][data-v=${sub}]`).click();
     else if(kind==='temas')await design.locator('.temachip').click();
     else if(kind==='seguir')await design.evaluate(()=>window.dispatchEvent(new Event('diccio:qa-seguir')));
     else if(kind==='onb'){
      await design.locator('[data-a=ajustes]').first().click();await design.locator('[data-a=repetirOnb]').click();
      for(let i=0;i<12&&!await design.locator('#onb [data-a=onbChip]').count();i++)await design.locator('#onbBtn').click();
     }
     await design.evaluate(()=>document.fonts.ready);
     const refFile=`${name}-${theme}-${width}-${label}-diseno.png`;await design.screenshot({path:fileURLToPath(new URL(refFile,out)),style:'#aviso{visibility:hidden!important}'});
     gallery.push(`<section><h2>${theme} · ${width} · ${label}</h2><div><img src="${refFile}" loading="lazy"><img src="${appFile}" loading="lazy"></div></section>`);
    }
   }
   const tabs=page.getByRole('tablist',{name:'Apartados de tu mochila'});
   assert.equal(await tabs.getByRole('tab').count(),5);assert.equal(await tabs.locator('svg').count(),5);
   const layout=await tabs.evaluate(n=>{const r=n.getBoundingClientRect();return{overflow:n.scrollWidth>n.clientWidth,tabs:[...n.querySelectorAll('[role=tab]')].map(t=>{const b=t.getBoundingClientRect(),label=t.querySelector('.pt');return{inside:b.left>=r.left&&b.right<=r.right+1,label:label.scrollWidth<=label.clientWidth+1}})}});
   assert.equal(layout.overflow,false);assert.ok(layout.tabs.every(t=>t.inside&&t.label));assert.equal(await tabs.locator('[data-v=vistas] i').innerText(),'99+');
   for(const sub of ['guardadas','gustan','listas','mias','vistas']){
    await tabs.locator(`[data-v=${sub}]`).click();assert.equal(await tabs.locator('[aria-selected=true]').getAttribute('data-v'),sub);
    const actions=page.locator('#mochila-panel>.acciones .btn');
    if(['guardadas','gustan','mias'].includes(sub)){
     const a=await actions.nth(0).boundingBox(),b=await actions.nth(1).boundingBox();assert.ok(Math.abs(a.width-b.width)<1);assert.equal(a.height,48);assert.equal(b.height,48);assert.equal(a.y,b.y);
     if(sub==='mias'){const third=await actions.nth(2).boundingBox();assert.ok(third.y>=a.y+a.height);assert.ok(third.width>a.width*1.9)}
    }
    await capture('mochila-'+sub,'mochila',sub);
   }
   await tabs.locator('[data-v=guardadas]').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator(':focus').getAttribute('data-v'),'gustan');await page.keyboard.press('End');assert.equal(await page.locator(':focus').getAttribute('data-v'),'vistas');await page.keyboard.press('Home');assert.equal(await page.locator(':focus').getAttribute('data-v'),'guardadas');
   await page.locator('#barra [data-v=yo]').click();assert.equal(await page.locator('[data-a=plus],.plan,.plus-h').count(),0);await capture('yo-gratis','yo');
   await page.locator('[data-a=seguir]').click();await page.getByRole('heading',{name:'Temas que sigues'}).waitFor();
   await page.locator('[data-a=todos][data-v=seguir]').click();assert.ok((await page.locator('.todos-f').innerText()).includes('Quitar todos'));
   const total=await page.locator('[data-a=swSeguir]').count();assert.equal(await page.locator('[data-a=swSeguir][aria-checked=true]').count(),total);await capture('seguir-todos','seguir');
   await page.locator('[data-a=todos][data-v=seguir]').click();assert.equal(await page.locator('[data-a=swSeguir][aria-checked=true]').count(),0);assert.ok((await page.locator('.todos-f').innerText()).startsWith('0 de '));
   await page.locator('[data-a=swSeguir]').first().click();assert.ok((await page.locator('.todos-f').innerText()).startsWith('1 de '));await page.keyboard.press('Escape');
   await page.locator('#barra [data-v=descubre]').click();await page.locator('.temachip').click();
   await page.locator('#hoja [data-a=todos]').click();assert.equal(await page.locator('#hoja [data-a=chipTema][aria-pressed=true]').count(),total);await capture('temas-todos','temas');
   await page.locator('#hoja [data-a=todos]').click();assert.equal(await page.locator('#hoja [data-a=chipTema][aria-pressed=true]').count(),0);assert.equal(await page.locator('#aviso').innerText(),'Sin temas marcados: saldrán palabras de todos');await capture('temas-vacios','temas');
   await page.locator('#hoja [data-a=chipTema]').first().click();assert.ok((await page.locator('#hoja .todos-f').innerText()).startsWith('1 de '));await page.keyboard.press('Escape');
   await page.locator('#barra [data-v=yo]').click();await page.locator('[data-a=ajustes]').first().click();await page.locator('[data-a=repetirOnb]').click();
   // Reach the existing topic step through the real onboarding controls.
   for(let i=0;i<10&&!await page.locator('#onb [data-a=onbChip]').count();i++)await page.locator('#onbBtn').click();
   await page.locator('#onb [data-a=todos]').click();await page.locator('#onb [data-a=todos]').click();
   assert.equal(await page.locator('#onbBtn').isDisabled(),true);assert.ok((await page.locator('#onb .todos-f').innerText()).startsWith('0 de '));await capture('bienvenida-temas-vacios','onb');
   await page.locator('#onb [data-a=onbChip]').first().click();assert.equal(await page.locator('#onbBtn').isDisabled(),false);assert.ok((await page.locator('#onb .todos-f').innerText()).startsWith('1 de '));
   await page.locator('#onb [data-a=todos]').click();assert.equal(await page.locator('#onb [data-a=onbChip][aria-pressed=true]').count(),13);await capture('bienvenida-temas-todos','onb');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await ctx.close();console.log(`${name}: revisión 07–15 ${theme} ${width}`);
  }
  // Empty collections still offer their illustrated state and show no zero badges.
  const empty=await browser.newContext({reducedMotion:'reduce',viewport:{width:375,height:667}});await mockAccounts(empty,{authenticated:true,state:{v3:1,onb:1,pista:1}});const page=await empty.newPage();await page.goto(base+'/mochila');await ready(page);
  assert.equal(await page.locator('.pestas i').count(),0);assert.equal(await page.locator('#mochila-panel .vacio').count(),1);await page.screenshot({path:fileURLToPath(new URL(name+'-mochila-vacia.png',out))});await empty.close();
  await writeFile(new URL(name+'-resultado.json',out),JSON.stringify({ok:true,checks:['pestañas sin desplazamiento a 375','números y 99+','dos acciones iguales y tercera debajo','teclado y foco','seleccionar/quitar todos en tres sitios','contador individual','bienvenida exige un tema','estado vacío','Yo sin pago','390/375/1280 Día y Noche']},null,2));
 }finally{await browser.close()}
}
await writeFile(new URL('index.html',out),'<!doctype html><html lang="es"><meta charset="utf-8"><title>Diccio · Revisión 07–15</title><style>body{font:16px system-ui;background:#eee}section>div{display:flex;gap:14px}img{width:48%;align-self:start}</style><h1>Diseño / app · revisión 07–15</h1><p><a href="navegacion/index.html">Navegación</a> · <a href="ruta/index.html">Ruta</a> · <a href="fondos/index.html">Fondos</a></p>'+gallery.join(''));
