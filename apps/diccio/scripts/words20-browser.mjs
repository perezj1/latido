import {chromium,webkit} from '@playwright/test';import {mockAccounts} from './mock-accounts.mjs';import assert from 'node:assert/strict';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
 const ctx=await browser.newContext({viewport:{width:375,height:667},reducedMotion:'reduce',serviceWorkers:'block'});
 const old='s19-23d544f2ca5077',state={v3:1,onb:1,pista:1,perfil:{nombre:'Ana',nivel:'C2',dia:99},listas:[{id:'repaso',n:'Guardadas',ids:['See',old]}],seguir:['expresiones'],hist:[[old,Date.now()]],propias:[{w:'eine Freikarte',tipo:'e',id:'u-old'}]};
 await mockAccounts(ctx,{authenticated:true,state});
 const page=await ctx.newPage();page.setDefaultTimeout(5000);await page.goto('http://127.0.0.1:5280/mochila');await page.waitForSelector('#mochila-guardadas');await page.waitForFunction(()=>!document.querySelector('#carga'));
 assert.equal(await page.locator('#mochila-guardadas i').textContent(),'1');
 assert.equal(await page.locator('#mochila-mias i, #mochila-vistas i').count(),0);
 assert.equal(await page.locator('.lpal').count(),1);
 assert.ok(await page.evaluate(id=>Object.values(localStorage).some(t=>t.includes(id)),old));
 await page.locator('#barra [data-v=descubre]').click();await page.waitForSelector('#feed article');
 assert.ok(await page.locator('.pal .w').evaluateAll(nodes=>nodes.every(n=>n.lastChild.textContent.trim().split(/\s+/).length===1)));
 console.log(engine.name(),'Datos anteriores conservados. Mochila y Descubre solo muestran palabras.');
 }finally{await browser.close()}
}
