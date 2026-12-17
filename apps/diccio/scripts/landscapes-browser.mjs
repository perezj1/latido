import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {copyFile,mkdir} from 'node:fs/promises';
import {mockAccounts} from './mock-accounts.mjs';
import {backgrounds} from '../src/backgrounds.js';
import {feedContrast} from './feed-contrast.mjs';
const base='http://127.0.0.1:5280',out='output/diccio/',errors=[];
for(const n of [20,21])await mkdir(out+n,{recursive:true});
const browser=await chromium.launch();
try{
const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block',hasTouch:true});
await mockAccounts(ctx,{authenticated:true,state:{v3:1,onb:1,pista:1,perfil:{nivel:'C2',dia:99},aj:{tema:'dia'}}});
await ctx.route('**/src/runtime.js*',async route=>{
 const response=await route.fetch();
 const body=(await response.text()).replace('cola=[];iVista=-1;rellenar();',`cola=[];iVista=-1;rellenar();diaP=PAL.find(p=>p.w==='Verfahrensmangel');cola.unshift(diaP,PAL.find(p=>p.w==='Unterlassungsverfügung'));`);
 await route.fulfill({response,body:body+`
 window.scene=(id,theme,quiet=false)=>{S.aj.quieto=quiet;S.perfil.fondo=id;S.aj.tema=theme;aplicarTema();irTab('descubre')};
 window.welcomeBG=()=>{abrirOnb();O.i=12;pintaOnb()};
 `});
});
const page=await ctx.newPage();page.setDefaultTimeout(12000);page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,160))});
page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
page.on('request',r=>{if(r.url().includes('supabase')&&/blob:|data:image|fileName|photoBlob/.test(r.postData()||''))errors.push('photo data')});
const ready=async()=>{await page.waitForSelector('#feed .w');await page.locator('#carga').waitFor({state:'detached'});await page.evaluate(()=>document.fonts.ready)};
const snap=async name=>page.screenshot({path:out+'21/'+name+'.png',style:'#aviso{visibility:hidden!important}'});
await page.goto(base+'/descubre');await ready();
const scene=async(id,theme='dia',quiet=false)=>page.evaluate(async args=>{window.scene(...args);await Promise.all([...document.querySelectorAll('#fondo img')].map(i=>i.decode()))},[id,theme,quiet]);
const cdp=await ctx.newCDPSession(page);
for(const [width,height] of [[375,812],[390,844],[375,667],[1280,900]]){
 await page.setViewportSize({width,height});
 for(const theme of ['dia','noche']){
 for(const f of backgrounds.slice(1)){
  await scene(f.id,theme);
  assert.ok(await page.locator('#feed .w').evaluateAll(els=>els.slice(0,2).every(el=>el.scrollWidth<=el.clientWidth+1)),f.id+' overflow');
  if(height===812){
   const name=f.id+'-'+theme;
   await snap(name);
   if(!f.anim)await copyFile(out+'21/'+name+'.png',out+'20/'+name+'.png');
   const bad=(await feedContrast(page)).filter(r=>r.contrast<r.required);
   if(bad.length)errors.push([name,bad[0]]);
  }
  await page.locator('.frase').first().click();
  if(height===812){await page.waitForTimeout(300);await snap(f.id+'-'+theme+'-frase')}
  if(f.anim&&theme==='dia'&&height===812){
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   const layer=await page.locator('#fondo .moving').elementHandle();
   await page.keyboard.press('ArrowDown');await page.waitForTimeout(650);
   assert.ok(await layer.evaluate(n=>n.isConnected&&document.querySelector('#feed').scrollTop>0));
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
   await scene(f.id,theme,true);assert.equal(await page.locator('#fondo .moving').count(),0);
  }
 }
 console.log(theme,width,height);
 }
}
await page.setViewportSize({width:375,height:812});
await page.emulateMedia({reducedMotion:'reduce'});
await scene('nevada');
const still=await page.locator('#fondo').screenshot();
await page.waitForTimeout(500);
assert.ok(still.equals(await page.locator('#fondo').screenshot()),'Movimiento reducido');
await page.emulateMedia({reducedMotion:'no-preference'});
await scene('parapente');
const start=await page.locator('#fondo').screenshot();
await page.waitForTimeout(500);
assert.ok(!start.equals(await page.locator('#fondo').screenshot()),'Parapentes en movimiento');
const grid=async()=>{await page.click('#barra [data-v=yo]');await page.click('[data-a=fondos]');await page.waitForSelector('#fds');await page.waitForTimeout(400)};
await scene('valle','noche');await grid();await snap('fondos-noche');await page.keyboard.press('Escape');await scene('valle');await grid();await snap('fondos');
await page.locator('#fds .fnd').last().evaluate(el=>el.scrollIntoView({block:'end',behavior:'instant'}));await page.waitForTimeout(300);await snap('animados');
await page.locator('#fds .fnd').first().evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
await copyFile(out+'21/fondos.png',out+'20/fondos.png');
assert.equal(await page.locator('#fds .fnd').count(),12);
for(const [w,h,color] of [[4000,3000,'white'],[600,1000,'black']]){
 const data=await page.evaluate(([w,h,color])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,w,h);return c.toDataURL()},[w,h,color]);
 const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-a=fotoElegir]')]);
 await chooser.setFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from(data.split(',')[1],'base64')});
 await page.waitForFunction(prev=>{const img=document.querySelector('.fndw img');return img?.complete&&img.naturalWidth===prev},Math.min(w,1600));
 await snap('fondos-'+color);await page.keyboard.press('Escape');await page.click('#barra [data-v=descubre]');
 await page.waitForSelector('.fondo-foto.'+(color==='white'?'fclaro':'foscuro'));await snap('foto-'+color);
 await page.reload();await ready();await page.waitForSelector('.fondo-foto');await grid();
}
await page.click('.fqui');await page.waitForSelector('#fds [data-v=suave][aria-pressed=true]');
await page.keyboard.press('Escape');await page.evaluate(()=>window.welcomeBG());await page.waitForSelector('#onb .fnd-foto');
await page.waitForTimeout(350);await snap('bienvenida');
const [choose]=await Promise.all([page.waitForEvent('filechooser'),page.click('#onb [data-a=fotoElegir]')]);
await choose.setFiles(out+'21/valle-dia.png');await page.waitForSelector('#onb .fndw [aria-pressed=true]');
await snap('bienvenida-foto');await page.click('#onb .fqui');await page.waitForSelector('#onb [data-v=suave][aria-pressed=true]');
assert.deepEqual(errors,[]);
}finally{await browser.close()}
