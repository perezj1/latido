import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mockAccounts} from './mock-accounts.mjs';

const browser=await chromium.launch();
try{
 for(const [device,ua,expected] of [
  ['Android','Mozilla/5.0 (Linux; Android 14) Chrome/130.0 Mobile Safari/537.36','En Brave para Android'],
  ['desktop','Mozilla/5.0 (Windows NT 10.0) Chrome/130.0 Safari/537.36','En Brave para ordenador'],
  ['iPhone','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/605.1.15','En iPhone y iPad']
 ]){
  const ctx=await browser.newContext({userAgent:ua,viewport:{width:375,height:667},reducedMotion:'reduce',serviceWorkers:'block'});
  await mockAccounts(ctx,{authenticated:true,installationOffered:false,state:{v3:1,onb:1,pista:1}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'brave',{value:{isBrave:async()=>true}}));
  const p=await ctx.newPage();
  p.setDefaultTimeout(6000);
  await p.goto(process.env.DICCIO_TEST_URL||'http://127.0.0.1:5280');
  await p.locator('#install-banner [data-a=installNative]').click();
  const guide=p.locator('#installation-guide');
  assert.equal(await guide.locator('.install-guide h2').innerText(),expected);
  assert.ok(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth));
  if(device==='Android'){
   assert.match(await guide.innerText(),/Añadir a pantalla de inicio/);
   await p.evaluate(()=>{
    const event=new Event('beforeinstallprompt',{cancelable:true});
    event.prompt=()=>{window.prompted=navigator.userActivation.isActive;return {outcome:'accepted'}};
    window.dispatchEvent(event);
   });
   await guide.locator('[data-a=installNative]').click();
   assert.equal(await p.evaluate(()=>window.prompted),true);
  }
  console.log(device,'OK');
  await ctx.close();
 }
}finally{await browser.close()}
