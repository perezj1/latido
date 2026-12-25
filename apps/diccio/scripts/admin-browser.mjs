import {chromium,webkit} from '@playwright/test';
import {mockAccounts,testUser} from './mock-accounts.mjs';
import {createHash} from 'node:crypto';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';

const out='output/diccio/admin';
await mkdir(out,{recursive:true});
const base='http://127.0.0.1:5280';
const fingerprint=createHash('sha256').update(testUser.id+':'+testUser.email).digest('hex');
const sample={asOf:'2026-12-25T12:30:00Z',registered:120,verified:116,linked:39,onboarded:124,subscribed:63,rounds:1300,learned:883,
  days:Array.from({length:30},(_,i)=>({day:new Date(Date.UTC(2026,11,i-4)).toISOString().slice(0,10),joined:i%6,active:i+3,answers:i+8,correct:i+3})),
  active:{1:32,7:64,30:93},levels:{A0:3,A1:30,A2:12,B1:31,B2:25,C1:14,C2:3},
  games:['significa','dice','hueco','articulo','escucha','plural','tarjetas'].map((m,i)=>({m,solved:132-i*19,attempts:264-i*16})),
  views:[['Aufenthaltsbewilligung',204],['Gemeinde',174],['Termin',144]],errors:[['Ausweis',30]]};
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  for(const role of ['owner','member','guest']){
   const c=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:375,height:667}});
   await mockAccounts(c,{authenticated:role!=='guest',state:{v3:1,onb:1,pista:1,perfil:{nivel:'A2'},aj:{tema:'dia'}}});
   let status=200,requests=0;
   if(role==='owner') await c.route('**/src/admin.js*',async route=>{
    const res=await route.fetch();
    await route.fulfill({response:res,body:(await res.text()).replace(/const ownerFingerprint = '[a-f0-9]+'/, "const ownerFingerprint = '"+fingerprint+"'")});
   });
   await c.route('**/rest/v1/rpc/diccio_admin_resumen*',async route=>{
    if(route.request().method()==='OPTIONS')return route.fallback();
    requests++;
    assert.equal(route.request().method(),'POST');
    return route.fulfill({status,json:status===200?sample:{code:'42501'},headers:{'access-control-allow-origin':'*'}});
   });
   const p=await c.newPage(),errors=[];p.setDefaultTimeout(7000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+'/admin');await p.locator('#carga').waitFor({state:'detached'});
   if(role==='owner'){
    await p.locator('.da-hero').waitFor();
    await p.locator('#carga').waitFor({state:'detached'});
    await p.waitForFunction(()=>document.elementFromPoint(innerWidth/2,155)?.closest('.da-panel'));
    assert.equal(await p.locator('#barra').isVisible(),false);
    for(const [width,height] of [[375,667],[390,844],[1280,860]]){
     await p.setViewportSize({width,height});
     for(const night of [false,true]){
      await p.locator('#app').evaluate((app,night)=>app.classList.toggle('noche',night),night);
      await p.screenshot({path:out+'/'+engine.name()+'-'+width+'-'+(night?'noche':'dia')+'.png'});
      assert.ok(await p.locator('.da-hero').evaluate(el=>el.clientWidth>=320));
      assert.ok(await p.locator('.da-panel').evaluate(el=>el.scrollWidth<=el.clientWidth));
     }
    }
    await p.locator('[data-key="1"]').click();
    assert.ok((await p.locator('.da-section').first().innerText()).includes('32'));
    await p.locator('[data-key=errors]').click();await p.getByText('Ausweis',{exact:true}).first().waitFor();
    await p.locator('[data-key=attempts]').click();
    assert.equal(await p.locator('.da-panel [aria-pressed=true]').count(),3);
    await p.locator('.da-panel .tb [data-a=cerrar]').click();
    await p.locator('[data-a=adminPanel]').click();
    await p.locator('.da-hero').waitFor();
    await p.goBack();await p.locator('[data-a=adminPanel]').waitFor();
    assert.equal(await p.locator('.da-panel').count(),0);
    status=403;
    await p.locator('[data-a=adminPanel]').click();
    await p.waitForURL('**/yo');await p.locator('.da-panel').waitFor({state:'detached'});
    assert.ok(requests>=3);
   }else{
    await p.waitForURL(role==='guest'?'**/entrar':'**/yo');
    assert.equal(requests,0);
   }
   assert.equal(await p.locator('.da-panel,[data-a=adminPanel]').count(),0);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),role,'OK');
   await c.close();
  }
 }finally{await browser.close()}
}
