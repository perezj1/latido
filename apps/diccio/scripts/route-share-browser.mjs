import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {mockAccounts} from './mock-accounts.mjs';
import {invite,shareMessage,emailUrl,whatsappUrl} from '../src/share.js';

const base=process.env.DICCIO_TEST_URL||'http://127.0.0.1:5281';
const reference=process.env.DICCIO_REFERENCE_URL||'http://127.0.0.1:8000/disenos/diccio.html';
const out=new URL('../output/diccio/16/',import.meta.url),gallery=[];
await mkdir(out,{recursive:true});
const fonts=await Promise.all([400,500,600,700,800].map(async weight=>{
 const data=await readFile(new URL(`../node_modules/@fontsource/poppins/files/poppins-latin-${weight}-normal.woff2`,import.meta.url));
 return `@font-face{font-family:Poppins;font-weight:${weight};src:url(data:font/woff2;base64,${data.toString('base64')})}`;
}));

async function ready(page,url,selector){
 await page.goto(url);
 await page.locator(selector).first().waitFor();
 await page.locator('#carga').waitFor({state:'detached'});
 await page.evaluate(()=>document.fonts.ready);
}

async function checkRoute(page){
 const issues=await page.evaluate(()=>{
  const cam=document.querySelector('#cam'),bounds=cam.getBoundingClientRect(),issues=[];
  const rect=node=>node.getBoundingClientRect();
  const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  if(cam.scrollWidth>cam.clientWidth||document.documentElement.scrollWidth>innerWidth)issues.push('desbordamiento horizontal');
  const marker=cam.querySelector('.ficha');
  if(getComputedStyle(marker).animationName!=='none'||getComputedStyle(marker.closest('.nodo'),'::before').animationName!=='none')issues.push('animación');
  const stages=cam.querySelectorAll('.ruta');
  if(stages.length!==8)issues.push('etapas');
  stages.forEach((stage,index)=>{
   const map=stage.querySelector('.topo'),deco=stage.querySelector('.deco');
   if(map.getAttribute('aria-hidden')!=='true'||getComputedStyle(map).pointerEvents!=='none'||map.querySelectorAll(':scope > path').length!==14)issues.push('mapa '+index);
   const obstacles=[deco,...stage.querySelectorAll('.disco,.ficha')];
   const labels=stage.querySelectorAll('.nom');
   if(labels.length!==6)issues.push('nombres');
   for(const label of labels){
    const box=rect(label);
    if(label.getAttribute('aria-hidden')!=='true'||!label.previousElementSibling.getAttribute('aria-label').startsWith(label.innerText))issues.push('etiqueta');
    if(label.scrollWidth>label.clientWidth+1||box.left<bounds.left||box.right>bounds.right)issues.push('corte '+index+' '+label.innerText);
    for(const other of obstacles)if(intersects(box,rect(other)))issues.push([index,label.innerText,other.className]);
   }
   if(stage.contains(marker)&&intersects(rect(marker),rect(deco)))issues.push('ilustración '+index);
  });
  return issues;
 });
 assert.deepEqual(issues,[]);
}

async function compare(name,browser,theme,width,height,progress){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 const state={v3:1,onb:1,pista:1,perfil:{nombre:'Ángela',suizo:'si'},aj:{tema:theme},camino:{0:progress}};
 const errors=[];
 try{
  await mockAccounts(ctx,{authenticated:true,state});
  await ctx.route('https://fonts.googleapis.com/**',route=>route.fulfill({contentType:'text/css',body:fonts.join('\n')}));
  await ctx.addInitScript(({state,origin})=>{
   if(location.origin===origin)localStorage.setItem('diccio-latido-v1',JSON.stringify({...state,cuenta:{correo:'ana@example.test'}}));
   Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.shared=data}});
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{if(window.denyCopy)throw Error('denied');window.copied=text}}});
  },{state,origin:new URL(reference).origin});
  const app=await ctx.newPage(),design=name==='chromium'?await ctx.newPage():null;
  const pages=[app,design].filter(Boolean);
  for(const page of pages){page.setDefaultTimeout(8000);page.on('pageerror',err=>errors.push(err.message))}
  async function capture(key){
   const id=`${name}-${theme}-${width}-${key}`;
   await Promise.all(pages.map(p=>p.screenshot({path:fileURLToPath(new URL(id+(p===app?'-app.png':'-diseno.png'),out))})));
   if(design)gallery.push(id);
  }
  await Promise.all(pages.map(p=>ready(p,p===app?base+'/ruta':reference+'#ruta','.nodo.ahora .ficha')));
  await Promise.all(pages.map(p=>p.locator('.nodo.ahora').evaluate(n=>n.scrollIntoView({block:'center'}))));
  assert.equal(await app.locator('#app').evaluate(n=>n.classList.contains('noche')),theme==='noche');
  await checkRoute(app);
  if(design){
   const paths=p=>p.locator('.topo path').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('d')));
   assert.deepEqual(await paths(app),await paths(design),'geometría del diseño');
  }
  await capture('ruta-'+progress);
  if(progress===6){
   assert.equal(await app.locator('.trofeo.hecho .disco').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(255, 201, 77)');
   await Promise.all(pages.map(p=>p.locator('.ruta').nth(1).evaluate(n=>n.scrollIntoView({block:'center'}))));
   await capture('etapa-2');
   await app.locator('.nodo.ahora').evaluate(n=>n.scrollIntoView({block:'center'}));
  }
  if(progress!==0){
   const box=await app.locator('.ficha').boundingBox();
   assert.ok(await app.evaluate(({x,y})=>document.elementFromPoint(x+26,y+15)?.closest('.ahora .disco')!=null,box),'la ficha debe dejar pasar el toque');
   await app.touchscreen.tap(box.x+26,box.y+15);
   await app.locator('#quiz,#tarj').waitFor();
  }else{
   await app.locator('.nodo.ahora .disco').tap();await app.locator('#tarj').waitFor();
   await Promise.all(pages.map(p=>ready(p,p===app?base+'/yo':reference+'#yo','.yt[data-a=compartirApp]')));
   await capture('yo');
   const header=app.getByRole('button',{name:'Compartir Diccio',exact:true});
   await header.focus();await app.keyboard.press('Enter');
   const options=app.locator('#hoja .comp-b');
   assert.equal(await options.count(),4);
   assert.equal(await options.first().getAttribute('href'),whatsappUrl);
   assert.equal(await options.nth(2).getAttribute('href'),emailUrl);
   for(let i=0;i<4;i++){
    assert.ok(await options.nth(i).evaluate(n=>n===document.activeElement),'foco en opción '+i);
    await app.keyboard.press('Tab');
   }
   assert.ok(await options.first().evaluate(n=>n===document.activeElement));
   await app.keyboard.press('Shift+Tab');
   assert.ok(await options.last().evaluate(n=>n===document.activeElement));
   await app.keyboard.press('Escape');
   assert.ok(await header.evaluate(n=>n===document.activeElement));
   await Promise.all(pages.map(p=>p.locator('#vista .scr').evaluate(n=>n.scrollTop=n.scrollHeight)));
   await capture('tarjeta');
   assert.ok((await app.locator('.yt[data-a=compartirApp]').boundingBox()).height>=44);
   await Promise.all(pages.map(p=>p.locator('.yt[data-a=compartirApp]').click()));
   await capture('compartir');
   await Promise.all(pages.map(p=>p.locator('[data-a=copiarApp]').click()));
   await app.locator('#aviso.on').waitFor();assert.equal(await app.locator('#aviso').innerText(),'Enlace copiado');
   assert.equal(await app.evaluate(()=>window.copied),shareMessage);
   assert.ok(await app.locator('#hoja').isHidden());await capture('copiado');
   await header.click();await app.locator('[data-a=compartirMas]').click();
   assert.deepEqual(await app.evaluate(()=>window.shared),invite);
   await app.evaluate(()=>{Object.defineProperty(navigator,'share',{value:undefined});window.denyCopy=true});
   await header.click();assert.equal(await options.count(),3);
   await app.locator('[data-a=copiarApp]').click();assert.equal(await app.locator('#aviso').innerText(),'No se pudo copiar');
  }
  assert.deepEqual(errors,[]);
 }finally{await ctx.close()}
}
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();
 try{
  for(const theme of ['dia','noche'])for(const [width,height] of [[390,844],[375,667],[1280,900]]){
   await Promise.all([0,2,5,6].map(progress=>compare(name,browser,theme,width,height,progress)));
   console.log(name,theme,width,'OK');
  }
 }finally{await browser.close()}
}
await writeFile(new URL('index.html',out),`<!doctype html><html lang="es"><meta charset="utf-8"><title>Diccio · Ruta y compartir</title><style>body{font:16px system-ui;background:#eee;margin:24px}section{display:flex;gap:12px}figure{margin:0;width:49%}img{max-width:100%}</style><h1>Ruta y compartir Diccio</h1>${gallery.sort().map(id=>`<h2>${id}</h2><section><figure>Diseño<br><img loading="lazy" src="${id}-diseno.png"></figure><figure>App<br><img loading="lazy" src="${id}-app.png"></figure></section>`).join('')}</html>`);
