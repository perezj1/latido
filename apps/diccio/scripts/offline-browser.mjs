import{chromium,webkit}from'@playwright/test';import assert from'node:assert/strict';
const base=process.env.DICCIO_PREVIEW_URL||'http://127.0.0.1:5281';
import{mockAccounts,testSession}from'./mock-accounts.mjs';
for(const[name,engine]of[['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();try{
  const ctx=await browser.newContext({reducedMotion:'reduce',viewport:{width:390,height:844},serviceWorkers:'allow'});
  await ctx.addInitScript(()=>{if(!localStorage.getItem('diccio:progress:guest'))localStorage.setItem('diccio:progress:guest',JSON.stringify({onb:1,pista:1}))});
  await mockAccounts(ctx);const page=await ctx.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>console.log(name,'error:',e.message));page.on('requestfailed',r=>console.log(name,'request failed:',new URL(r.url()).pathname,r.failure()?.errorText));await page.goto(base);await page.locator('#welcome').waitFor();await page.locator('#carga').waitFor({state:'detached'});
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))});
  const keys=await page.evaluate(async()=>{const keys=[];for(const name of await caches.keys())for(const req of await(await caches.open(name)).keys())keys.push(req.url);return keys});
  assert.ok(keys.some(k=>k.includes('/assets/runtime-')));assert.equal(keys.some(k=>k.includes('.supabase.co')||new URL(k).pathname.startsWith('/auth')||new URL(k).pathname.startsWith('/videos/')),false);
  // Use an already authenticated session fixture after the shell is cached.
  // No synthetic JWT is sent to a real backend through WebKit's worker network.
  await ctx.setOffline(true);await page.evaluate(session=>localStorage.setItem('diccio:auth',JSON.stringify(session)),testSession);await page.goto(base+'/descubre');try{await page.locator('#feed article').first().waitFor()}catch(error){console.log((await page.locator('body').innerText()).slice(-1200));throw error}await page.locator('#carga').waitFor({state:'detached'});
  await page.locator('#feed article').first().locator('[data-a=marcar]').click();await page.goto(base+'/mochila');await page.locator('.lpal').first().waitFor();
  await page.goto(base+'/juega');await page.locator('[data-a=modo][data-v=significa]').click();await page.locator('#quiz .op').first().waitFor();
  console.log(name+': app, palabras, guardadas y juegos sin conexión; Auth y Supabase fuera de caché');
 }finally{await browser.close()}
}
