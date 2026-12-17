import {chromium,webkit} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='output/diccio/22';
await mkdir(out,{recursive:true});
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  for(const [width,height] of [[375,667],[390,844],[1280,900]]){
   const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
   await mockAccounts(context,{authenticated:true,state:{v3:1,onb:1,pista:1,perfil:{nivel:'C2',suizo:'si',dia:90},seguir:['comida','tiempo','transporte','suizo','familia']}});
   await context.route('**/src/runtime.js*',async route=>{
    const response=await route.fetch();
    await route.fulfill({response,body:await response.text()+`
    window.practice=(name)=>{
      irTab('descubre');
      if(name==='descubre')return cola.slice(0,10).map(p=>p.cat);
      if(name==='tema'){abrirCat('comida');return practiceWords('comida').length}
      if(name==='tarjetas'){A.tarjCat('comida');return T.ps.map(p=>p.niv)}
      if(name==='test'){A.test();return Q.orden.map(p=>p.niv)}
      if(name==='ruta'){jugarNodo(1,1);return Q.pool.map(p=>p.niv)}
      if(name==='reto')A.reto('cero');else A.modo(name);
      return Q.pool.map(p=>p.niv)
    };`});
   });
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:5280/descubre');await page.waitForSelector('#feed .w');await page.waitForFunction(()=>!document.querySelector('#carga'));
   for(const name of ['descubre','tema','tarjetas','ruta','significa','dice','articulo','hueco','escucha','plural','mezcla','reto','test']){
    const values=await page.evaluate(name=>window.practice(name),name);
    if(name==='descubre')assert.equal(new Set(values).size,5);
    else if(name==='tema')assert.ok(values>20);
    else if(name==='test')assert.equal(new Set(values).size,6);
    else assert.ok(values.length&&values.every(v=>v==='C2'));
    if(!['descubre','tema','tarjetas'].includes(name))assert.equal(await page.locator('#quiz .op').count(),3);
    if(engine===chromium)await page.screenshot({path:out+'/'+width+'-'+name+'.png'});
   }
   assert.deepEqual(errors,[]);await context.close();console.log(engine.name(),width,'OK');
  }
 }finally{await browser.close()}
}
