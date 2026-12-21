import {chromium,webkit} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import assert from 'node:assert/strict';

const url=process.env.DICCIO_TEST_URL||'http://127.0.0.1:5280';
const key='diccio:install:offered',week=7*86400000;
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const ctx=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
  await mockAccounts(ctx,{authenticated:true,installationOffered:false,state:{v3:1,onb:1,pista:1}});
  const page=await ctx.newPage();
  page.setDefaultTimeout(6000);
  const banner=page.locator('#install-banner');
  const read=()=>page.evaluate(k=>Number(localStorage.getItem(k)),key);
  const open=async()=>{
   await page.goto(url+'/descubre');
   await page.locator('#feed .w').first().waitFor();
   await page.locator('#carga').waitFor({state:'detached'});
  };
  const now=Date.now();
  await page.clock.setFixedTime(now);
  await open();
  await banner.locator('[data-a=installLater]').click();
  assert.equal(await read(),now);
  const age=async ms=>page.evaluate(([k,time])=>localStorage.setItem(k,String(time)),[key,now-ms]);
  await age(week-1);
  await open();
  assert.equal(await banner.count(),0);
  await page.clock.setFixedTime(now+1);
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await banner.waitFor();
  assert.equal(await read(),now+1);
  await open();
  assert.equal(await banner.count(),0);
  await age(week);
  await open();
  await banner.waitFor();
  await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
  await age(week);
  await open();
  assert.equal(await banner.count(),0);
  await page.evaluate(k=>{localStorage.removeItem('diccio:install:installed');localStorage.setItem(k,'1')},key);
  await open();
  assert.equal(await banner.count(),0);
  assert.equal(await read(),now+1);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
