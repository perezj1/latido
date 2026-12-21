import {chromium,webkit} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import assert from 'node:assert/strict';

for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const ctx=await browser.newContext({viewport:{width:375,height:667},reducedMotion:'reduce',serviceWorkers:'block'});
  await mockAccounts(ctx,{authenticated:true,state:{v3:1,onb:0,perfil:{nivel:'A1',aviso:{npal:true,pal:3}}}});
  await ctx.route('**/src/daily-alerts.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace("location.hostname==='diccio.latido.ch'","true")});
  });
  await ctx.route('**/src/runtime.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+`
    window.openSettings=()=>navigate('/yo/notificaciones');window.step=k=>{O.i=PASOS.findIndex(p=>p.k===k||p.id===k);pintaOnb()};
    window.calls=[];
    window.configure=()=>{
     Object.defineProperty(accounts.client,'functions',{value:{invoke:async(name,{body})=>{calls.push(body.action);return {data:{ok:true}}}}});
     Object.defineProperty(window,'Notification',{value:{permission:'default',requestPermission:async()=>{calls.push('permission');return Notification.permission=window.permissionChoice||'granted'}}});
     const pushManager={getSubscription:async()=>pushManager.sub,subscribe:async()=>pushManager.sub={toJSON:()=>({endpoint:'mock'})}};
     Object.defineProperty(navigator,'serviceWorker',{value:{ready:Promise.resolve({pushManager})}});
    };
   `});
  });
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:5280/descubre');
  await p.locator('#onbBtn').waitFor();
  await p.evaluate(()=>{window.configure();window.step('dia')});
  assert.equal(await p.locator('#onb h1').innerText(),'Elige tu objetivo');
  await p.evaluate(()=>window.step('aviso'));
  assert.doesNotMatch(await p.locator('#onb .noti strong').innerText(),/, (der|die|das)$/);
  await p.locator('[data-a=onbPal][data-v="5"]').click();
  assert.equal(await p.locator('#onbBtn').innerText(),'Activar notificaciones');
  await p.evaluate(()=>window.permissionChoice='denied');
  await p.locator('#onbBtn').click();
  await p.getByText('Volver a intentar',{exact:true}).waitFor();
  assert.match(await p.locator('#onbAlertStatus').innerText(),/Permite las notificaciones/);
  assert.deepEqual(await p.evaluate(()=>window.calls),['permission']);
  await p.locator('[data-a=onbSkipAlerts]').click();
  await p.locator('#onb .fnd').first().waitFor();
  await p.locator('[data-a=onbAtras]').click();
  assert.equal(await p.locator('#onbBtn').innerText(),'Continuar');
  await p.evaluate(()=>{window.permissionChoice='granted';Notification.permission='default';window.calls=[]});
  await p.locator('[data-a=onbSwPal]').click();
  await p.getByText('Notificaciones activadas en este dispositivo',{exact:true}).waitFor();
  assert.equal(await p.locator('[data-a=onbPal][aria-pressed=true]').innerText(),'5');
  await p.locator('#onbBtn').click();
  await p.locator('#onb .fnd').first().waitFor();
  assert.equal(await p.locator('#onb .fnd').count(),12);
  assert.equal(await p.locator('#onb .fnd.bloq').count(),9);
  assert.deepEqual(await p.evaluate(()=>window.calls),['permission','enable']);
  await p.locator('#onb .fnd.bloq').last().click();
  assert.equal(await p.locator('#onb [aria-pressed=true]').getAttribute('data-v'),'suave');
  await p.locator('#onbBtn').click();
  await p.locator('#onbBtn').click();
  await p.locator('#onb').waitFor({state:'detached'});
  await p.evaluate(()=>window.openSettings());
  await p.locator('#avs').waitFor();
  assert.equal(await p.locator('[data-a=probarNoti]').count(),0);
  assert.deepEqual(await p.evaluate(()=>window.calls),['permission','enable']);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
