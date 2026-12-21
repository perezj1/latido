import {chromium,webkit} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const url=process.env.DICCIO_TEST_URL||'http://127.0.0.1:5280';
const links=readFileSync('public/fuentes-vocabulario.txt','utf8').match(/https:\/\/\S+/g);
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  for(const [tema,width,height] of [['dia',375,667],['noche',390,844]]){
   const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
   await mockAccounts(ctx,{authenticated:true,state:{v3:1,onb:1,pista:1,aj:{tema}}});
   const p=await ctx.newPage();
   p.setDefaultTimeout(5500);
   await p.goto(url+'/yo');
   await p.locator('[data-a=ajustes]').first().click();
   const button=p.locator('[data-a=fuentes]');
   await button.scrollIntoViewIfNeeded();
   const before=await button.evaluate(el=>el.closest('.pant').scrollTop);
   await button.click();
   const panel=p.locator('.vocab-sources');
   await panel.waitFor();
   assert.deepEqual(await panel.locator('a').evaluateAll(nodes=>nodes.map(n=>n.href.replace(location.origin+'/lexikon26.json','https://diccio.latido.ch/lexikon26.json')).sort()),links.sort());
   assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth));
   await panel.getByRole('button',{name:'Volver'}).click();
   assert.equal(await button.evaluate(el=>el.closest('.pant').scrollTop),before);
   assert.ok(await button.evaluate(el=>el===document.activeElement));
   await p.locator('#aj').locator('..').locator('.tb button').first().click();
   await p.locator('[data-a=avisos]').first().click();
   await p.locator('#avs').waitFor();
   assert.equal(await p.locator('[data-a=probarNoti]').count(),0);
   await ctx.close();
   console.log(engine.name(),tema,'OK');
  }
 }finally{await browser.close()}
}
