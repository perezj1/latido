import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {mockAccounts} from './mock-accounts.mjs';
const base=process.env.DICCIO_PREVIEW_URL||'http://127.0.0.1:5281',out=new URL('../output/diccio/voz-automatica/',import.meta.url);
await mkdir(out,{recursive:true});
for(const[name,engine]of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();try{
  for(const theme of ['dia','noche'])for(const[width,height]of [[390,844],[375,667],[1280,900]]){
   const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
   await mockAccounts(ctx,{authenticated:true,state:{v3:1,onb:1,pista:1,perfil:{nombre:'Ana',nivel:'C2',dia:99},aj:{tema:theme,voz:'masculina',vozAviso:false}}});
   await ctx.addInitScript(()=>{
    window.__spoken=[];window.__noVoice=false;window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>window.__noVoice?[]:[{name:'Hedda',lang:'de-DE'}],cancel(){},speak(u){window.__spoken.push({text:u.text,voice:u.voice.name,rate:u.rate});queueMicrotask(()=>u.onend?.())}}});
   });
   const page=await ctx.newPage();await page.goto(base+'/descubre');await page.locator('#barra').waitFor({state:'visible'});await page.locator('#carga').waitFor({state:'detached'});
   await page.locator('#feed article').first().locator('[data-a=decir]').click();await page.waitForFunction(()=>window.__spoken.length===1);
   const word=await page.locator('#feed article h2').first().evaluate(n=>n.lastChild.textContent.trim());
   assert.equal(await page.evaluate(()=>window.__spoken[0].text),word);
   assert.equal((await page.evaluate(()=>window.__spoken))[0].voice,'Hedda');assert.equal(await page.locator('#hoja.on').count(),0);
   await page.locator('#barra [data-v=yo]').click();assert.equal(await page.locator('[data-a=voz]').count(),0);
   await page.screenshot({path:fileURLToPath(new URL(`${name}-${theme}-${width}-yo.png`,out))});
   await page.locator('[data-a=ajustes]').click();assert.equal(await page.locator('[data-a=vozElegir]').count(),0);
   await page.locator('[data-a=ajVel][data-v="0.75"]').click();assert.equal((await page.evaluate(()=>window.__spoken)).at(-1).rate,.75);
   await page.screenshot({path:fileURLToPath(new URL(`${name}-${theme}-${width}-ajustes.png`,out))});
   await page.evaluate(()=>window.__noVoice=true);await page.locator('[data-a=ajVel][data-v="0.9"]').click();await page.waitForFunction(()=>document.querySelector('#aviso').textContent.includes('No hay una voz en alemán'));
   await ctx.close();
  }
  console.log(`${name}: voz automática, sin selector ni modal, aviso sin voz; tres tamaños, Día/Noche`);
 }finally{await browser.close()}
}
